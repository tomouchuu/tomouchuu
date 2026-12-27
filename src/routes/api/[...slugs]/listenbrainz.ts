import { Elysia } from "elysia";

// Reads are public: no token or environment variables are needed.
const LISTENBRAINZ_API_URL = "https://api.listenbrainz.org/1";
const LISTENBRAINZ_USER = "tomouchuu";
// ListenBrainz asks clients to identify themselves as `Name/version ( contact )`.
const USER_AGENT = "tomouchuu-site/1.0 ( https://tomo.uchuu.dev )";
/** Give up on each ListenBrainz request after this long. */
const TIMEOUT_MS = 3_000;
const CACHE_TTL_MS = 30_000;
const CACHE_CONTROL = `public, max-age=${CACHE_TTL_MS / 1000}`;

export type ListenBrainzTrack = {
  track: string;
  artist: string;
  release?: string;
  /** True for the `playing-now` listen, false for the last finished listen. */
  nowPlaying: boolean;
  /** Unix time in seconds; only set for finished listens. */
  listenedAt?: number;
  /** Cover Art Archive thumbnail; only set when ListenBrainz maps the release to art. */
  coverArtUrl?: string;
  trackUrl?: string;
  artistUrl?: string;
  releaseUrl?: string;
};

/**
 * Thrown for any ListenBrainz failure: a network error, a non-OK response, a
 * body we can't parse, or no listens at all (404). Elysia calls
 * `toResponse()`, so the client gets a JSON error and Eden resolves with
 * `error` set instead of data.
 */
export class ListenBrainzError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ListenBrainzError";
  }

  toResponse() {
    return Response.json({ error: this.message }, { status: this.status });
  }
}

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const stringOf = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value : undefined;

const musicBrainzUrl = (kind: "recording" | "artist" | "release", mbid: unknown) => {
  const id = stringOf(mbid);
  return id ? `https://musicbrainz.org/${kind}/${encodeURIComponent(id)}` : undefined;
};

/**
 * Fetches a ListenBrainz user endpoint and returns its `payload`. Throws
 * `ListenBrainzError` on network failures, timeouts, non-OK responses, non-JSON bodies
 * and bodies without a `payload` object.
 */
export async function callListenBrainz(path: string): Promise<Json> {
  const url = `${LISTENBRAINZ_API_URL}/user/${LISTENBRAINZ_USER}/${path}`;

  let response: Response;
  try {
    response = await fetch(url, {
      headers: { "User-Agent": USER_AGENT },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (cause) {
    console.error(`[listenbrainz] ${path} request failed`, {
      reason: cause instanceof Error ? cause.message : String(cause),
    });
    throw new ListenBrainzError(502, "Could not reach ListenBrainz");
  }

  if (!response.ok) {
    console.error(`[listenbrainz] ${path} returned HTTP ${response.status}`);
    throw new ListenBrainzError(502, `ListenBrainz returned HTTP ${response.status}`);
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    console.error(`[listenbrainz] ${path} returned a non-JSON body`);
    throw new ListenBrainzError(502, "Unexpected response from ListenBrainz");
  }

  if (!isObject(body) || !isObject(body.payload)) {
    console.error(`[listenbrainz] ${path} returned a body without a payload`);
    throw new ListenBrainzError(502, "Unexpected response from ListenBrainz");
  }

  return body.payload;
}

/**
 * Turns the first listen of a `playing-now` or `listens` payload into a track.
 * Returns `null` when the payload has no usable listen.
 */
export function parseListen(payload: Json): ListenBrainzTrack | null {
  const listens = Array.isArray(payload.listens) ? payload.listens : [];
  const listen = listens[0];
  if (!isObject(listen) || !isObject(listen.track_metadata)) {
    return null;
  }

  const metadata = listen.track_metadata;
  const track = stringOf(metadata.track_name);
  const artist = stringOf(metadata.artist_name);
  if (!track || !artist) {
    return null;
  }

  const info = isObject(metadata.additional_info) ? metadata.additional_info : {};
  const mapping = isObject(metadata.mbid_mapping) ? metadata.mbid_mapping : {};
  const artistMbids = Array.isArray(mapping.artist_mbids)
    ? mapping.artist_mbids
    : Array.isArray(info.artist_mbids)
      ? info.artist_mbids
      : [];

  // Only link art the mapping says exists, so the widget never shows a broken image.
  const caaId = mapping.caa_id;
  const caaReleaseMbid = stringOf(mapping.caa_release_mbid);
  const coverArtUrl =
    caaReleaseMbid && (typeof caaId === "number" || stringOf(caaId))
      ? `https://coverartarchive.org/release/${encodeURIComponent(caaReleaseMbid)}/${encodeURIComponent(String(caaId))}-250.jpg`
      : undefined;

  const nowPlaying = listen.playing_now === true || payload.playing_now === true;
  const listenedAt = typeof listen.listened_at === "number" ? listen.listened_at : undefined;

  return {
    track,
    artist,
    release: stringOf(metadata.release_name),
    nowPlaying,
    listenedAt: nowPlaying ? undefined : listenedAt,
    coverArtUrl,
    trackUrl: musicBrainzUrl("recording", mapping.recording_mbid ?? info.recording_mbid),
    artistUrl: musicBrainzUrl("artist", artistMbids[0]),
    releaseUrl: musicBrainzUrl("release", mapping.release_mbid ?? info.release_mbid),
  };
}

/**
 * Returns the track playing now, falling back to the last listen. A failed
 * `playing-now` call is logged and treated as "nothing playing", so the last
 * listen can still be shown. Throws `ListenBrainzError` (404) when there are
 * no listens and (502) when the last-listen call fails.
 */
export async function fetchLatestListen(): Promise<ListenBrainzTrack> {
  let playing: ListenBrainzTrack | null = null;
  try {
    playing = parseListen(await callListenBrainz("playing-now"));
  } catch {
    // Already logged by callListenBrainz; fall back to the last listen.
  }
  if (playing) {
    return { ...playing, nowPlaying: true };
  }

  const last = parseListen(await callListenBrainz("listens?count=1"));
  if (!last) {
    throw new ListenBrainzError(404, "No listens found");
  }

  return { ...last, nowPlaying: false };
}

// Per-isolate cache so a busy page doesn't call ListenBrainz on every request.
let cached: { value: ListenBrainzTrack; expiresAt: number } | null = null;

/** Clears the in-memory cache. Exported for tests. */
export const clearListenBrainzCache = () => {
  cached = null;
};

/** `fetchLatestListen`, served from the per-isolate cache for `CACHE_TTL_MS`. */
export async function getLatestListen(): Promise<ListenBrainzTrack> {
  const now = Date.now();
  if (!cached || cached.expiresAt <= now) {
    cached = { value: await fetchLatestListen(), expiresAt: now + CACHE_TTL_MS };
  }
  return cached.value;
}

export const listenbrainz = new Elysia({
  aot: false,
  normalize: "typebox",
  prefix: "/listenbrainz",
})
  .error({ ListenBrainzError })
  .get("/latest", async ({ set }): Promise<ListenBrainzTrack> => {
    const value = await getLatestListen();
    set.headers["cache-control"] = CACHE_CONTROL;
    return value;
  });
