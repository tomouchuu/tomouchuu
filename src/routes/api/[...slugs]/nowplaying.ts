import { Elysia } from "elysia";
import { CIDER_CACHE_TTL_MS, getCiderNowPlaying, type NowPlaying } from "./cider";
import { getLatestListen, ListenBrainzError, type ListenBrainzTrack } from "./listenbrainz";

export type { NowPlaying, NowPlayingLink } from "./cider";

// Short enough that the widget picks up a Cider play/pause within one poll.
const CACHE_CONTROL = `public, max-age=${CIDER_CACHE_TTL_MS / 1000}`;

const fromListenBrainz = (listen: ListenBrainzTrack): NowPlaying => ({
  source: "listenbrainz",
  nowPlaying: listen.nowPlaying,
  track: { name: listen.track, url: listen.trackUrl },
  artists: [{ name: listen.artist, url: listen.artistUrl }],
  album: listen.release ? { name: listen.release, url: listen.releaseUrl } : undefined,
  artworkUrl: listen.coverArtUrl,
  listenedAt: listen.listenedAt,
});

/**
 * Live Cider playback first; when Cider fails or nothing is playing there,
 * the ListenBrainz playing-now / last listen. Throws `ListenBrainzError`
 * (404 no listens, 502 ListenBrainz failure) only when both sources fail.
 */
export async function fetchNowPlaying(): Promise<NowPlaying> {
  const cider = await getCiderNowPlaying();
  if (cider) return cider;
  return fromListenBrainz(await getLatestListen());
}

export const nowplaying = new Elysia({
  aot: false,
  normalize: "typebox",
  prefix: "/nowplaying",
})
  .error({ ListenBrainzError })
  .get("/", async ({ set }): Promise<NowPlaying> => {
    const value = await fetchNowPlaying();
    set.headers["cache-control"] = CACHE_CONTROL;
    return value;
  });
