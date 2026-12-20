import type { Handle } from "@sveltejs/kit/hooks";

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

const isCalendarPath = (pathname: string) => /^\/(api\/)?calendar\/?$/.test(pathname);

/** Adds `CALENDAR_SECURITY_HEADERS` to `/calendar` and `/api/calendar` responses. */
export const handleCalendarHeaders: Handle = async ({ event, resolve }) => {
  const response = await resolve(event);
  if (isCalendarPath(event.url.pathname)) {
    for (const [name, value] of Object.entries(CALENDAR_SECURITY_HEADERS)) {
      response.headers.set(name, value);
    }
  }
  return response;
};
