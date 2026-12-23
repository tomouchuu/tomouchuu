import { CALENDAR_SOURCE } from "$app/env/private";

/**
 * Where busy times come from:
 * - `live`: the Fastmail calendar;
 * - `sample`: made-up times (`sample-slots.ts`), without contacting Fastmail;
 * - `unavailable`: neither, because the production site isn't set up for `live`
 *   and made-up times there would look real.
 */
export type CalendarSource = "live" | "sample" | "unavailable";

export const PRODUCTION_HOST = "tomo.uchuu.dev";
/** `vite dev`, `vite preview` and `scripts/site.ts`. */
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

/**
 * `live` needs both a production build (`cloudflare.config.ts` sets
 * `CALENDAR_SOURCE`) and a production or local address. Everything else,
 * such as a Preview, a version URL or a missing setting, never is.
 */
export const calendarSourceFor = (
  hostname: string,
  setting: string | undefined = CALENDAR_SOURCE,
): CalendarSource => {
  const live = setting === "live";
  if (hostname === PRODUCTION_HOST) return live ? "live" : "unavailable";
  return live && LOCAL_HOSTS.has(hostname) ? "live" : "sample";
};
