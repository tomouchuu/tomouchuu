import type { Handle } from "@sveltejs/kit/hooks";
import { deLocalizeUrl } from "#lib/paraglide/runtime.js";

/**
 * Hardening for the busy/free calendar only (the page and its API). There is
 * deliberately no site-wide CSP or framing rule: those could break artwork,
 * fonts or embeds on other pages.
 */
export const CALENDAR_SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
} as const;

const isCalendarPath = (url: URL) => /^\/(api\/)?calendar\/?$/.test(deLocalizeUrl(url).pathname);

/** Adds `CALENDAR_SECURITY_HEADERS` to `/calendar` (in every language) and `/api/calendar` responses. */
export const handleCalendarHeaders: Handle = async ({ event, resolve }) => {
  const response = await resolve(event);
  if (isCalendarPath(event.url)) {
    for (const [name, value] of Object.entries(CALENDAR_SECURITY_HEADERS)) {
      response.headers.set(name, value);
    }
  }
  return response;
};
