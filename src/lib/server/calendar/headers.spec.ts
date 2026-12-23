import { describe, expect, it } from "vitest";
import { handleCalendarHeaders as handle } from "./headers";

const respond = async (path: string) => {
  const url = new URL(`http://localhost${path}`);
  const event = { url, request: new Request(url) } as Parameters<typeof handle>[0]["event"];
  return handle({ event, resolve: async () => new Response("ok") });
};

const CALENDAR_HEADERS = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "x-frame-options": "DENY",
};

describe("handleCalendarHeaders", () => {
  it.each(["/calendar", "/calendar/", "/ja/calendar", "/ja/calendar/", "/api/calendar"])("hardens %s", async (path) => {
    const response = await respond(path);

    for (const [name, value] of Object.entries(CALENDAR_HEADERS)) {
      expect(response.headers.get(name), name).toBe(value);
    }
  });

  it.each(["/", "/about", "/ja", "/ja/about", "/api/nowplaying", "/calendars", "/ja/calendars"])("leaves %s alone (no site-wide headers)", async (path) => {
    const response = await respond(path);

    for (const name of Object.keys(CALENDAR_HEADERS)) {
      expect(response.headers.get(name), name).toBeNull();
    }
    expect(response.headers.get("content-security-policy")).toBeNull();
  });
});
