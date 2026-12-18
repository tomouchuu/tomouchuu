import { getApp } from "#lib/queries/index.ts";

import type { NowPlaying, NowPlayingLink } from "../../routes/api/[...slugs]/nowplaying";

export type { NowPlaying, NowPlayingLink };

/** The widget polls no faster than this; the server caches Cider for 5 s. */
export const NOW_PLAYING_POLL_MS = 10_000;

/**
 * Loads the track playing now in Cider, falling back to ListenBrainz
 * (playing now, then last listen). Resolves `null` when there are no listens
 * at all and throws on any other failure.
 */
export async function fetchNowPlaying(
  baseUrl?: string,
  fetcher?: typeof globalThis.fetch,
): Promise<NowPlaying | null> {
  const app = getApp(baseUrl, fetcher);
  const resp = await app.api.nowplaying.get();

  // Eden resolves with `{ data: null, error }` on HTTP errors instead of throwing.
  if (resp.error) {
    if (resp.error.status === 404) {
      return null;
    }
    throw new Error("Could not load now-playing data");
  }

  if (!resp.data) {
    throw new Error("Could not load now-playing data");
  }

  return resp.data;
}
