import { Elysia, t } from "elysia";
import { env } from "$env/dynamic/private";

const LASTFM_API_URL = "https://ws.audioscrobbler.com/2.0/";
const LASTFM_USER = "TminatorT";
const USER_AGENT = "Tomo-API/11.0.0 (tomo.uchuu.dev)";

/**
 * Thrown for any Last.fm failure: a missing key, a network error, a Last.fm
 * `{ error, message }` body (Last.fm can send these with HTTP 200), or a
 * response shape we don't understand. Elysia calls `toResponse()`, so the
 * client gets a JSON error and Eden resolves with `error` set instead of data.
 */
export class LastFmError extends Error {
  constructor(
    public status: number,
    message: string,
    public lastFmCode?: number,
  ) {
    super(message);
    this.name = "LastFmError";
  }

  toResponse() {
    return Response.json(
      { error: this.message, lastFmCode: this.lastFmCode ?? null },
      { status: this.status },
    );
  }
}

// Required: LASTFM_API_KEY. Set it with `wrangler secret put LASTFM_API_KEY`
// for production, `npx wrangler preview base-config secret put LASTFM_API_KEY`
// for Worker Previews, and in `.dev.vars` for local runs.
const getLastFmApiKey = () => {
  if (!env.LASTFM_API_KEY) {
    console.error("[lastfm] LASTFM_API_KEY is not configured");
    throw new LastFmError(500, "Last.fm is not configured");
  }

  return env.LASTFM_API_KEY;
};

type LastFmParams = Record<string, string>;

/**
 * Calls a Last.fm method and returns the parsed JSON body. Throws
 * `LastFmError` on network failures, non-JSON bodies and Last.fm `error`
 * responses. Logs Last.fm's `error`/`message` but never the request URL,
 * because it carries the API key.
 */
export async function callLastFm(
  method: string,
  params: LastFmParams = {},
): Promise<Record<string, unknown>> {
  const url = new URL(LASTFM_API_URL);
  url.searchParams.append("user", LASTFM_USER);
  url.searchParams.append("api_key", getLastFmApiKey());
  url.searchParams.append("format", "json");
  url.searchParams.append("method", method);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.append(key, value);
  }

  let response: Response;
  try {
    response = await fetch(url.href, { headers: { "User-Agent": USER_AGENT } });
  } catch (cause) {
    console.error(`[lastfm] ${method} request failed`, {
      reason: cause instanceof Error ? cause.message : String(cause),
    });
    throw new LastFmError(502, "Could not reach Last.fm");
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    console.error(`[lastfm] ${method} returned a non-JSON body`, {
      httpStatus: response.status,
    });
    throw new LastFmError(502, "Unexpected response from Last.fm");
  }

  if (!data || typeof data !== "object") {
    console.error(`[lastfm] ${method} returned an unexpected body`, {
      httpStatus: response.status,
    });
    throw new LastFmError(502, "Unexpected response from Last.fm");
  }

  const body = data as Record<string, unknown>;
  if (body.error !== undefined) {
    const code = Number(body.error);
    console.error(`[lastfm] ${method} returned an error`, {
      httpStatus: response.status,
      error: code,
      message: body.message,
    });
    throw new LastFmError(
      // 6 is "invalid parameters" (e.g. unknown album/artist/track).
      code === 6 ? 404 : 502,
      `Last.fm error ${code}: ${String(body.message ?? "Unknown error")}`,
      code,
    );
  }

  if (!response.ok) {
    console.error(`[lastfm] ${method} returned HTTP ${response.status}`);
    throw new LastFmError(502, `Last.fm returned HTTP ${response.status}`);
  }

  return body;
}

const textOf = (value: unknown): string | undefined => {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "#text" in value) {
    const text = (value as Record<string, unknown>)["#text"];
    return typeof text === "string" ? text : undefined;
  }
  return undefined;
};

/**
 * Turns a `user.getRecentTracks` body into the latest track. Handles `track`
 * as an array, as a single object (Last.fm collapses one-item lists), and the
 * now-playing entry (`@attr.nowplaying` is the string "true").
 */
export function parseLatestTrack(data: Record<string, unknown>): LastFmLatestTrack {
  const recentTracks = data.recenttracks as Record<string, unknown> | undefined;
  if (!recentTracks || typeof recentTracks !== "object") {
    console.error("[lastfm] user.getRecentTracks response has no recenttracks");
    throw new LastFmError(502, "Unexpected response from Last.fm");
  }

  const tracks = Array.isArray(recentTracks.track)
    ? recentTracks.track
    : recentTracks.track
      ? [recentTracks.track]
      : [];
  const latest = tracks[0] as Record<string, unknown> | undefined;

  if (!latest) {
    throw new LastFmError(404, "No recent tracks found");
  }

  const artist = textOf(latest.artist);
  const track = typeof latest.name === "string" ? latest.name : undefined;
  if (!artist || !track) {
    console.error("[lastfm] latest track is missing its artist or name");
    throw new LastFmError(502, "Unexpected response from Last.fm");
  }

  const attr = latest["@attr"] as Record<string, unknown> | undefined;
  const nowPlaying = attr?.nowplaying;

  return {
    artist,
    album: textOf(latest.album) ?? "",
    track,
    isLive: nowPlaying === true || nowPlaying === "true" ? true : undefined,
  };
}

interface LastFmInfo {
  name?: unknown;
  userplaycount?: unknown;
  url?: unknown;
}

const parseInfo = (
  data: Record<string, unknown>,
  key: "album" | "artist" | "track",
  method: string,
) => {
  const info = data[key] as LastFmInfo | undefined;
  if (!info || typeof info !== "object") {
    console.error(`[lastfm] ${method} response has no ${key}`);
    throw new LastFmError(404, `${key[0].toUpperCase()}${key.slice(1)} not found`);
  }

  return {
    name: String(info.name ?? ""),
    playedCount: parseInt(String(info.userplaycount ?? "0"), 10) || 0,
    url: String(info.url ?? ""),
  };
};

export interface LastFmAlbum {
  name: string;
  playedCount: number;
  url: string;
}

export interface LastFmArtist {
  name: string;
  playedCount: number;
  url: string;
}

export interface LastFmTrack {
  name: string;
  playedCount: number;
  url: string;
}

export interface LastFmLatestTrack {
  artist: string;
  album: string;
  track: string;
  isLive?: boolean;
}

export const lastfm = new Elysia({
  aot: false,
  normalize: "typebox",
  prefix: "/lastfm",
})
  .error({ LastFmError })
  .post(
    "/album",
    async ({ body }): Promise<LastFmAlbum> => {
      const data = await callLastFm("album.getInfo", {
        artist: body.artist,
        album: body.album,
      });
      return parseInfo(data, "album", "album.getInfo");
    },
    {
      body: t.Object({
        album: t.String(),
        artist: t.String(),
      }),
    },
  )
  .post(
    "/artist",
    async ({ body }): Promise<LastFmArtist> => {
      const data = await callLastFm("artist.getInfo", { artist: body.artist });
      return parseInfo(data, "artist", "artist.getInfo");
    },
    {
      body: t.Object({
        artist: t.String(),
      }),
    },
  )
  .post(
    "/track",
    async ({ body }): Promise<LastFmTrack> => {
      const data = await callLastFm("track.getInfo", {
        artist: body.artist,
        track: body.track,
      });
      return parseInfo(data, "track", "track.getInfo");
    },
    {
      body: t.Object({
        artist: t.String(),
        track: t.String(),
      }),
    },
  )
  .get("/latest", async (): Promise<LastFmLatestTrack> => {
    const data = await callLastFm("user.getRecentTracks", { limit: "1" });
    return parseLatestTrack(data);
  });
