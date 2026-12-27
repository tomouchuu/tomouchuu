/**
 * Reads Thomas's live playback state from Cider (an Apple Music client).
 *
 * The URL is a public Cider "link" share: the id at the end is what grants
 * access, so anyone with it can read the playback state. Rotate it in Cider
 * and update this one constant if it ever needs changing. No token or
 * environment variable is needed.
 */
export const CIDER_LINK_URL = "https://exp-rise.cider.sh/api/v2/link/public/zohGdN0M9OCYDqrQmSscpA";
/** Give up on Cider after this long and fall back to ListenBrainz. */
const CIDER_TIMEOUT_MS = 3_000;
/** How long each Worker isolate keeps Cider's answer. */
export const CIDER_CACHE_TTL_MS = 5_000;
/** Artwork edge in px substituted into Cider's `{w}x{h}` template (shown at 48 CSS px, so this covers 3x+ screens). */
const ARTWORK_SIZE = 300;

export type NowPlayingLink = {
  name: string;
  url?: string;
};

export type NowPlaying = {
  /** `cider` for live Cider playback, `listenbrainz` for the fallback. */
  source: "cider" | "listenbrainz";
  /** True while the track is playing; false for the last finished listen. */
  nowPlaying: boolean;
  track: NowPlayingLink;
  artists: NowPlayingLink[];
  album?: NowPlayingLink;
  artworkUrl?: string;
  /** Unix time in seconds; only set for a finished ListenBrainz listen. */
  listenedAt?: number;
  /** Cider only: playback position at `at` (Unix ms) and the track length. */
  progress?: { positionMs: number; durationMs: number; at: number };
};

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const stringOf = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value : undefined;

const numberOf = (value: unknown): number | undefined =>
  typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : undefined;

/** Accepts only https URLs on the given host (or its subdomains), so we never link or load anything else. */
const httpsUrlOn = (value: unknown, host: string): string | undefined => {
  const raw = stringOf(value);
  if (!raw) return undefined;
  try {
    const url = new URL(raw);
    const ok = url.protocol === "https:" && (url.hostname === host || url.hostname.endsWith(`.${host}`));
    return ok ? url.toString() : undefined;
  } catch {
    return undefined;
  }
};

const appleMusicUrl = (value: unknown) => httpsUrlOn(value, "music.apple.com");

const artworkUrlOf = (artwork: unknown): string | undefined => {
  if (!isObject(artwork)) return undefined;
  const template = stringOf(artwork.template);
  const sized = template?.includes("{w}")
    ? template.replaceAll("{w}", String(ARTWORK_SIZE)).replaceAll("{h}", String(ARTWORK_SIZE))
    : undefined;
  return httpsUrlOn(sized, "mzstatic.com") ?? httpsUrlOn(artwork.url, "mzstatic.com");
};

/**
 * Maps a Cider link body to a track. Returns `null` unless Cider reports a
 * track that is actively playing (paused, stopped and offline all count as
 * "nothing playing" so the caller can fall back to ListenBrainz).
 */
export function parseCider(body: unknown): NowPlaying | null {
  if (!isObject(body) || !isObject(body.track)) return null;

  const playback = isObject(body.playback) ? body.playback : {};
  // `playback.playing` is authoritative; `status` ("paused" observed) covers bodies without it.
  const playing =
    typeof playback.playing === "boolean" ? playback.playing : body.status === "playing";
  if (!playing) return null;

  const track = body.track;
  const title = stringOf(track.title);
  if (!title) return null;

  const artists: NowPlayingLink[] = (Array.isArray(track.artists) ? track.artists : [])
    .filter(isObject)
    .flatMap((artist) => {
      const name = stringOf(artist.name);
      return name ? [{ name, url: appleMusicUrl(artist.url) }] : [];
    });
  if (artists.length === 0) {
    const name = stringOf(track.artist);
    if (!name) return null;
    artists.push({ name });
  }

  const albumInfo = isObject(track.album) ? track.album : {};
  const albumTitle = stringOf(albumInfo.title);
  const album = albumTitle ? { name: albumTitle, url: appleMusicUrl(albumInfo.url) } : undefined;

  const urls = isObject(track.urls) ? track.urls : {};
  const durationMs = numberOf(playback.durationMs) ?? numberOf(track.durationMs);
  const positionMs = numberOf(playback.positionMs);
  const at = numberOf(playback.at);

  return {
    source: "cider",
    nowPlaying: true,
    track: { name: title, url: appleMusicUrl(urls.appleMusic) ?? album?.url },
    artists,
    album,
    artworkUrl: artworkUrlOf(track.artwork),
    progress:
      durationMs !== undefined && positionMs !== undefined && at !== undefined
        ? { positionMs, durationMs, at }
        : undefined,
  };
}

/**
 * Fetches the Cider link and returns the track playing now, or `null` when
 * nothing is playing or Cider fails in any way (network error, timeout,
 * non-OK status, non-JSON or unexpected body). Failures are logged, never thrown.
 */
export async function fetchCider(): Promise<NowPlaying | null> {
  let response: Response;
  try {
    response = await fetch(CIDER_LINK_URL, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(CIDER_TIMEOUT_MS),
    });
  } catch (cause) {
    console.error("[cider] request failed", {
      reason: cause instanceof Error ? cause.message : String(cause),
    });
    return null;
  }

  if (!response.ok) {
    console.error(`[cider] returned HTTP ${response.status}`);
    return null;
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    console.error("[cider] returned a non-JSON body");
    return null;
  }

  if (!isObject(body)) {
    console.error("[cider] returned an unexpected body");
    return null;
  }

  return parseCider(body);
}

// Per-isolate cache of finished lookups only (failures included). A pending one belongs to the
// request that started it: Workers can cancel it with that request, and others would wait forever.
let cached: { value: NowPlaying | null; expiresAt: number } | null = null;

/** Cider's current track, kept for `CIDER_CACHE_TTL_MS`. Simultaneous requests each do their own lookup. */
export async function getCiderNowPlaying(): Promise<NowPlaying | null> {
  if (cached && cached.expiresAt > Date.now()) return cached.value;
  const value = await fetchCider();
  cached = { value, expiresAt: Date.now() + CIDER_CACHE_TTL_MS };
  return value;
}

/** Clears the in-memory cache. Exported for tests. */
export const clearCiderCache = () => {
  cached = null;
};
