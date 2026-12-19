import type { PersonalData, WorkItem } from "#lib/queries/personal.ts";
import type { PageLoad } from "./$types";

export const prerender = true;

/**
 * Hands the timeline the work history the home page already loaded (the
 * `personal` query), so navigating Home → About renders it at once instead of
 * showing a loading state. Reads the cache only, so navigation never waits on
 * the network. The page is prerendered and the `/api` catch-all cannot be
 * fetched while prerendering, so on the server, or with an empty cache (a
 * direct visit), `work` is null and the timeline fetches on mount as before.
 */
export const load: PageLoad = async ({ parent }) => {
  const { queryClient } = await parent();
  const work: WorkItem[] | null =
    queryClient.getQueryData<PersonalData>(["personal"])?.work ?? null;

  return { work };
};
