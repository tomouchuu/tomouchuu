import { getLondonToday } from "#lib/calendar/dates.ts";
import type { PageServerLoad } from "./$types";

// Busy times are live data fetched in the browser from `/api/calendar`, so
// this page is never prerendered (unlike /about). The server renders the
// shell; the month grid appears once the query resolves.
export const prerender = false;

/** The date the visible dates count from, so the server and the browser show the same month. */
export const load: PageServerLoad = () => ({ today: getLondonToday() });
