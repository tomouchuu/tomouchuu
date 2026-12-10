import { getApp } from "#lib/queries/index.ts";

import type { ListenBrainzTrack } from "../../routes/api/[...slugs]/listenbrainz";

export type { ListenBrainzTrack };

/**
 * Loads the track playing now (or the last one played). Resolves `null` when
 * ListenBrainz has no listens and throws on any other failure.
 */
export async function fetchListenBrainzData(
  baseUrl?: string,
  fetcher?: typeof globalThis.fetch,
): Promise<ListenBrainzTrack | null> {
  const app = getApp(baseUrl, fetcher);
  const resp = await app.api.listenbrainz.latest.get();

  // Eden resolves with `{ data: null, error }` on HTTP errors instead of throwing.
  if (resp.error) {
    if (resp.error.status === 404) {
      return null;
    }
    throw new Error("Could not load ListenBrainz data");
  }

  if (!resp.data) {
    throw new Error("Could not load ListenBrainz data");
  }

  return resp.data;
}
