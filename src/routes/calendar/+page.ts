// Busy times are live data fetched in the browser from `/api/calendar`, so
// this page is never prerendered (unlike /about). The server renders the
// shell; the month grid appears once the query resolves.
export const prerender = false;
