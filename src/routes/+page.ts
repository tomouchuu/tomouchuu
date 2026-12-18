import { fetchNowPlaying } from "#lib/queries/nowplaying.ts";
import { fetchPersonalData } from "#lib/queries/personal.ts";
import type { PageLoad } from "./$types";

export const load: PageLoad = async ({ fetch, parent, url }) => {
  const { queryClient } = await parent();

  await Promise.all([
    queryClient.prefetchQuery({
      queryKey: ["nowplaying"],
      queryFn: () => fetchNowPlaying(url.origin, fetch),
    }),
    queryClient.prefetchQuery({
      queryKey: ["personal"],
      queryFn: () => fetchPersonalData(url.origin, fetch),
    }),
  ]);
};
