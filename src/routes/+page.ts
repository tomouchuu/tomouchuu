import { fetchNowPlaying } from "#lib/queries/nowplaying.ts";
import { fetchPersonalData } from "#lib/queries/personal.ts";
import type { PageLoad } from "./$types";
import { browser } from "$app/env";

/**
 * Starts the home page queries early without waiting for them. The page
 * renders its loading states and fills in reactively as each query resolves.
 *
 * Awaiting here held back hydration (and every link on the page) until the
 * slowest upstream answered: now-playing (Cider, then ListenBrainz) can take
 * 20 s or fail, which left only the server-rendered About, Calendar and
 * uchuu.dev links on screen (#48).
 *
 * Nothing is fetched on the server: queries are disabled there (see
 * `+layout.ts`) and nothing hands the cache to the client, so a server
 * prefetch only delayed the first byte.
 */
export const load: PageLoad = async ({ fetch, parent, url }) => {
  if (!browser) return;

  const { queryClient } = await parent();

  // prefetchQuery never rejects. The components mount while these requests
  // are in flight and reuse them, so they retry once like the components do
  // (prefetchQuery defaults to no retry): one failed response must not leave
  // the page empty until the next poll.
  void queryClient.prefetchQuery({
    queryKey: ["nowplaying"],
    queryFn: () => fetchNowPlaying(url.origin, fetch),
    retry: 1,
  });
  void queryClient.prefetchQuery({
    queryKey: ["personal"],
    queryFn: () => fetchPersonalData(url.origin, fetch),
    retry: 1,
  });
};
