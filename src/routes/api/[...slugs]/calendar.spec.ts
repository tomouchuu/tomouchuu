import { readFileSync } from "node:fs";
import { inspect } from "node:util";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clearCalendarCache, clearRateLimits, MAX_REQUESTS, MAX_REQUESTS_PER_MINUTE } from "#lib/server/calendar/index.ts";

// Fake Worker secrets: names as in production, made-up values.
const env = vi.hoisted(() => ({
  CALENDAR_SOURCE: "live" as string | undefined,
  FASTMAIL_USERNAME: "me@example.test" as string | undefined,
  FASTMAIL_APP_PASSWORD: "secret" as string | undefined,
  FASTMAIL_CALENDAR_URL: "https://caldav.fastmail.com/dav/calendars/user/me/default/" as string | undefined,
}));
vi.mock("$app/env/private", () => ({
  get CALENDAR_SOURCE() {
    return env.CALENDAR_SOURCE;
  },
  get FASTMAIL_USERNAME() {
    return env.FASTMAIL_USERNAME;
  },
  get FASTMAIL_APP_PASSWORD() {
    return env.FASTMAIL_APP_PASSWORD;
  },
  get FASTMAIL_CALENDAR_URL() {
    return env.FASTMAIL_CALENDAR_URL;
  },
}));

const { app } = await import("#lib/server/api.ts");
const { sampleSlots } = await import("#lib/server/calendar/sample-slots.ts");

const ics = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//test//EN
BEGIN:VEVENT
UID:1
DTSTAMP:20261101T000000Z
DTSTART:20261110T090000Z
DTEND:20261110T100000Z
SUMMARY:Private
END:VEVENT
END:VCALENDAR`;

const escapeXml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const multistatus = (calendar: string) => `<?xml version="1.0" encoding="utf-8"?>
<d:multistatus xmlns:d="DAV:" xmlns:cal="urn:ietf:params:xml:ns:caldav">
  <d:response>
    <d:href>/dav/calendars/user/me/default/1.ics</d:href>
    <d:propstat>
      <d:prop><cal:calendar-data>${escapeXml(calendar)}</cal:calendar-data></d:prop>
      <d:status>HTTP/1.1 200 OK</d:status>
    </d:propstat>
  </d:response>
</d:multistatus>`;

const NOVEMBER = "start=2026-11-01T00:00:00.000Z&end=2026-12-01T00:00:00.000Z";

let ip = 0;
/** A fresh address per call keeps the in-memory rate limiter out of the way. */
const call = (query = NOVEMBER, address = `10.0.0.${++ip}`, origin = "http://localhost") =>
  app.handle(
    new Request(`${origin}/api/calendar?${query}`, {
      headers: { "cf-connecting-ip": address },
    }),
  );

const stubFetch = (respond: () => Response | Promise<Response>) => {
  const fetchMock = vi.fn(async () => respond());
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

const LOG_METHODS = ["debug", "error", "info", "log", "warn"] as const;

/** Everything logged, as text. Fails if an error object was logged, because its message can quote private text. */
const logged = () => {
  const calls = LOG_METHODS.flatMap((method) => vi.mocked(console[method]).mock.calls);
  const holdsError = (value: unknown): boolean =>
    value instanceof Error || (typeof value === "object" && value !== null && Object.values(value).some(holdsError));
  expect(holdsError(calls), "log an error's name, not the error").toBe(false);
  return inspect(calls, { depth: null, maxStringLength: null, maxArrayLength: null });
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-11-01T12:00:00Z"));
  for (const method of LOG_METHODS) vi.spyOn(console, method).mockImplementation(() => {});
  env.CALENDAR_SOURCE = "live";
  env.FASTMAIL_USERNAME = "me@example.test";
  env.FASTMAIL_APP_PASSWORD = "secret";
  env.FASTMAIL_CALENDAR_URL = "https://caldav.fastmail.com/dav/calendars/user/me/default/";
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
  clearCalendarCache();
  clearRateLimits();
});

describe("GET /api/calendar", () => {
  it("returns { slots } on success, same shape as busy-calendar, cacheable for 60 s", async () => {
    stubFetch(() => new Response(multistatus(ics), { status: 207 }));

    const response = await call();

    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("public, max-age=60");
    expect(await response.json()).toEqual({
      slots: [
        {
          start: "2026-11-10T09:00:00.000Z",
          end: "2026-11-10T10:00:00.000Z",
          allDay: false,
        },
      ],
      today: "2026-11-01",
    });
  });

  it.each([
    [401, 503, "Calendar service credentials were rejected"],
    [403, 503, "Calendar service credentials were rejected"],
    [404, 502, "Calendar service returned an unexpected response"],
  ])("maps upstream %i to %i { error } without retrying", async (upstream, status, message) => {
    const fetchMock = stubFetch(() => new Response("", { status: upstream }));

    const response = await call();

    expect(response.status).toBe(status);
    expect(response.headers.get("cache-control")).toBeNull();
    expect(await response.json()).toEqual({ error: message });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("maps a persistent network failure to 502 after retrying", async () => {
    const fetchMock = stubFetch(() => {
      throw new TypeError("fetch failed");
    });

    const response = await call();

    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: "Could not reach calendar service" });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it.each([
    ["an empty reply", ""],
    ["a maintenance page", "<!doctype html><html><body><h1>Down for maintenance</h1></body></html>"],
  ])("answers 502 for %s from Fastmail, not an empty calendar", async (_label, body) => {
    stubFetch(() => new Response(body, { status: 200 }));

    const response = await call();

    expect(response.status).toBe(502);
    expect(response.headers.get("cache-control")).toBeNull();
    expect(await response.json()).toEqual({ error: "Calendar service returned an unexpected response" });
  });

  it("never logs event details or the account when an event is unreadable or Fastmail fails", async () => {
    const broken = "BEGIN:VCALENDAR\nSecret dentist line without a separator\nEND:VCALENDAR";
    env.FASTMAIL_CALENDAR_URL = "https://caldav.fastmail.com/dav/calendars/user/me@example.test/default/";
    const fetchMock = stubFetch(() => new Response(multistatus(broken), { status: 207 }));
    expect((await call()).status).toBe(502);
    fetchMock.mockImplementation(async () => new Response("Secret error page", { status: 404 }));
    expect((await call("start=2026-12-01T00:00:00.000Z&end=2027-01-01T00:00:00.000Z")).status).toBe(502);

    expect(logged()).toContain("ParserError");
    expect(logged()).toContain("CalDavBadResponseError");
    expect(logged()).not.toMatch(/secret|dentist|example\.test/i);
  });

  it("logs only an unexpected failure's name", async () => {
    // Not valid XML: the parser throws, which no typed error covers.
    stubFetch(() => new Response("<d:multistatus><d:response>Secret</d:response><!-- Secret", { status: 207 }));

    expect((await call()).status).toBe(500);

    expect(logged()).not.toContain("Secret");
    expect(vi.mocked(console.error).mock.calls).toEqual([["[calendar] unexpected failure", { error: "Error" }]]);
  });

  it.each([
    ["Fastmail rejects the login", "CalDavAuthError", () => new Response("", { status: 401 })],
    ["Fastmail answers with an error", "CalDavBadResponseError", () => new Response("", { status: 404, statusText: `No ${env.FASTMAIL_CALENDAR_URL}` })],
    [
      "the request can't be sent",
      "CalDavNetworkError",
      () => {
        throw new TypeError(`Request cannot be constructed from a URL that includes credentials: ${env.FASTMAIL_CALENDAR_URL}`);
      },
    ],
  ])("logs no part of a calendar URL that contains a login when %s", async (_label, tag, respond) => {
    env.FASTMAIL_CALENDAR_URL = "https://urluser%40example.test:urlpassword@caldav.fastmail.com/dav/calendars/user/me/default/?key=urlkey";
    stubFetch(respond);

    await call();

    expect(logged()).toContain(tag);
    expect(logged()).not.toMatch(/urluser|example\.test|urlpassword|urlkey/);
  });

  it("logs the error tag but never the credentials", async () => {
    stubFetch(() => new Response("", { status: 401 }));

    await call();

    expect(logged()).toContain("CalDavAuthError");
    expect(logged()).not.toContain("secret");
    expect(logged()).not.toContain(btoa(`${env.FASTMAIL_USERNAME}:secret`));
  });

  it.each([
    ["no parameters", ""],
    ["no end", "start=2026-11-01T00:00:00.000Z"],
    ["a date that is not ISO", "start=yesterday&end=2026-12-01T00:00:00.000Z"],
    ["an end before the start", "start=2026-12-01T00:00:00.000Z&end=2026-11-01T00:00:00.000Z"],
    ["a range over 100 days", "start=2026-01-01T00:00:00.000Z&end=2026-12-01T00:00:00.000Z"],
  ])("rejects %s with 400 { error } before calling Fastmail", async (_label, query) => {
    const fetchMock = stubFetch(() => new Response(multistatus(ics), { status: 207 }));

    const response = await call(query);

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: expect.any(String) });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ["missing", undefined],
    ["blank", "   "],
  ])("answers 503 { error } when the secrets are %s, without calling Fastmail", async (_label, value) => {
    env.FASTMAIL_APP_PASSWORD = value;
    const fetchMock = stubFetch(() => new Response(multistatus(ics), { status: 207 }));

    const response = await call();

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "Calendar service is not configured" });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(logged()).toContain("FASTMAIL_APP_PASSWORD");
    expect(logged()).not.toContain("me@example.test");
  });

  it(`allows ${MAX_REQUESTS} requests a minute per IP, then answers 429 with Retry-After`, async () => {
    const fetchMock = stubFetch(() => new Response(multistatus(ics), { status: 207 }));

    for (let i = 0; i < MAX_REQUESTS; i++) {
      expect((await call(NOVEMBER, "192.0.2.1")).status).toBe(200);
    }
    const limited = await call(NOVEMBER, "192.0.2.1");

    expect(limited.status).toBe(429);
    expect(await limited.json()).toEqual({ error: "Too many requests" });
    expect(Number(limited.headers.get("retry-after"))).toBeGreaterThan(0);
    expect(limited.headers.get("x-ratelimit-remaining")).toBe("0");
    // Other clients are unaffected, and the repeats were served from the cache.
    expect((await call(NOVEMBER, "192.0.2.2")).status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("never lets titles, descriptions, attendees or locations into the response", async () => {
    const privateIcs = readFileSync(
      new URL("../../../lib/server/calendar/fixtures/private-details.ics", import.meta.url),
      "utf8",
    );
    stubFetch(() => new Response(multistatus(privateIcs), { status: 207 }));

    const response = await call();
    const body = await response.text();

    expect(response.status).toBe(200);
    const { slots } = JSON.parse(body) as { slots: Record<string, unknown>[] };
    expect(slots.length).toBeGreaterThan(0);
    for (const slot of slots) {
      expect(Object.keys(slot).every((key) => ["start", "end", "allDay", "startDate", "endDate"].includes(key))).toBe(true);
    }
    for (const leak of ["Secret", "therapy", "Baker Street", "documents", "secret.example", "secret-uid", "mailto:"]) {
      expect(body).not.toContain(leak);
    }
  });
});

it("asks Fastmail for an hour past the last visible day, for times without a zone in summer", async () => {
  const fetchMock = stubFetch(() => new Response(multistatus(ics), { status: 207 }));

  await call("start=2026-11-01T00:00:00.000Z&end=2027-02-05T00:00:00.000Z");

  const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
  expect(init.body).toContain('end="20270202T010000Z"');
});

describe("GET /api/calendar source", () => {
  const PRODUCTION = "https://tomo.uchuu.dev";
  const PREVIEW = "https://my-branch-tomouchuu.example.workers.dev";
  const from = (origin: string) => call(NOVEMBER, undefined, origin);

  // The Fastmail secrets are set in every case: only the build and the address decide.
  it.each([
    ["a preview build on its own address", "sample", PREVIEW],
    ["a production build on a workers.dev address", "live", PREVIEW],
    ["a build without the setting", undefined, PREVIEW],
    ["a preview build run locally", "sample", "http://localhost"],
    ["a build without the setting run locally", undefined, "http://localhost"],
    ["an address that only looks like production", "live", "https://tomo.uchuu.dev.example.test"],
  ])("answers %s with sample times, without calling Fastmail", async (_label, source, origin) => {
    env.CALENDAR_SOURCE = source;
    const fetchMock = stubFetch(() => new Response(multistatus(ics), { status: 207 }));

    const response = await from(origin);

    expect(response.status).toBe(200);
    const { slots } = (await response.json()) as { slots: unknown[] };
    expect(slots).toEqual(sampleSlots(new Date("2026-11-01T00:00:00Z"), new Date("2026-12-01T00:00:00Z")));
    expect(slots.length).toBeGreaterThan(0);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("answers a production build on the production address from Fastmail", async () => {
    const fetchMock = stubFetch(() => new Response(multistatus(ics), { status: 207 }));

    const response = await from(PRODUCTION);

    expect(await response.json()).toEqual({
      slots: [{ start: "2026-11-10T09:00:00.000Z", end: "2026-11-10T10:00:00.000Z", allDay: false }],
      today: "2026-11-01",
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("does not serve cached Fastmail times to another address", async () => {
    stubFetch(() => new Response(multistatus(ics), { status: 207 }));

    const live = await (await from(PRODUCTION)).json();

    expect(await (await from(PREVIEW)).json()).not.toEqual(live);
  });

  it.each([undefined, "sample"])("answers 503 on the production address when the setting is %s, never sample times", async (source) => {
    env.CALENDAR_SOURCE = source;
    const fetchMock = stubFetch(() => new Response(multistatus(ics), { status: 207 }));

    const response = await from(PRODUCTION);

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "Calendar service is not configured" });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("GET /api/calendar visible dates", () => {
  const event = (uid: string, start: string, end: string) =>
    `BEGIN:VEVENT\nUID:${uid}\nDTSTAMP:20261101T000000Z\nDTSTART${start}\nDTEND${end}\nEND:VEVENT`;
  // Around 24 December to 24 March, the dates visible on Christmas Eve.
  const events = [
    event("yesterday", ":20261223T090000Z", ":20261223T100000Z"),
    event("into-today", ":20261223T220000Z", ":20261224T020000Z"),
    event("holiday", ";VALUE=DATE:20261220", ";VALUE=DATE:20261227"),
    event("last-day", ":20270324T230000Z", ":20270325T030000Z"),
    event("too-late", ":20270325T000000Z", ":20270325T010000Z"),
    event("too-late-all-day", ";VALUE=DATE:20270325", ";VALUE=DATE:20270326"),
  ].join("\n");
  const busy = `BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//test//EN\n${events}\nEND:VCALENDAR`;
  const ask = async (start: string, end: string, origin?: string) => {
    const response = await call(`start=${start}T00:00:00.000Z&end=${end}T00:00:00.000Z`, undefined, origin);
    expect(response.status).toBe(200);
    return (await response.json()) as { slots: Record<string, unknown>[]; today: string };
  };

  beforeEach(() => vi.setSystemTime(new Date("2026-12-24T18:00:00Z")));

  it("returns only what falls on them, cut at both ends, whatever range is asked for", async () => {
    stubFetch(() => new Response(multistatus(busy), { status: 207 }));

    expect(await ask("2026-12-01", "2027-01-01")).toEqual({
      today: "2026-12-24",
      slots: [
        { start: "2026-12-24T00:00:00.000Z", end: "2026-12-27T00:00:00.000Z", allDay: true, startDate: "2026-12-24", endDate: "2026-12-27" },
        { start: "2026-12-24T00:00:00.000Z", end: "2026-12-24T02:00:00.000Z", allDay: false },
      ],
    });
    expect((await ask("2027-03-01", "2027-05-01")).slots).toEqual([
      { start: "2027-03-24T23:00:00.000Z", end: "2027-03-25T00:00:00.000Z", allDay: false },
    ]);
  });

  it.each([
    ["past", "2026-11-01", "2026-12-24"],
    ["far-off", "2027-03-25", "2027-05-01"],
  ])("returns nothing for %s dates, real or sample, without calling Fastmail", async (_label, start, end) => {
    const fetchMock = stubFetch(() => new Response(multistatus(busy), { status: 207 }));

    expect((await ask(start, end)).slots).toEqual([]);
    expect((await ask(start, end, "https://my-branch-tomouchuu.example.workers.dev")).slots).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("cuts the sample times to the same dates", async () => {
    const { slots } = await ask("2026-12-01", "2027-01-01", "https://my-branch-tomouchuu.example.workers.dev");

    expect(slots.length).toBeGreaterThan(0);
    expect(slots.every((slot) => String(slot.start) >= "2026-12-24")).toBe(true);
  });

  it("moves on at midnight in London, and is never cached past it", async () => {
    const early = event("early", ":20270701T100000Z", ":20270701T110000Z");
    const late = event("late", ":20270702T100000Z", ":20270702T110000Z");
    const summer = `BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//test//EN\n${early}\n${late}\nEND:VCALENDAR`;
    stubFetch(() => new Response(multistatus(summer), { status: 207 }));
    const july = "start=2027-07-01T00:00:00.000Z&end=2027-07-31T00:00:00.000Z";

    vi.setSystemTime(new Date("2027-07-01T22:59:30.500Z")); // 23:59:30 in London
    const before = await call(july);
    expect(before.headers.get("cache-control")).toBe("public, max-age=29");
    expect(await before.json()).toMatchObject({ today: "2027-07-01", slots: [{}, {}] });

    vi.setSystemTime(new Date("2027-07-01T23:00:00Z"));
    const after = await call(july);
    expect(after.headers.get("cache-control")).toBe("public, max-age=60");
    expect(await after.json()).toEqual({
      today: "2027-07-02",
      slots: [{ start: "2027-07-02T10:00:00.000Z", end: "2027-07-02T11:00:00.000Z", allDay: false }],
    });
  });
});

it("does not cache an answer that Fastmail finished after midnight in London", async () => {
  vi.setSystemTime(new Date("2026-11-01T23:59:58Z"));
  stubFetch(() => {
    vi.setSystemTime(new Date("2026-11-02T00:00:03Z"));
    return new Response(multistatus(ics), { status: 207 });
  });

  expect((await call()).headers.get("cache-control")).toBe("public, max-age=0");
});

describe("GET /api/calendar caching", () => {
  it("serves a repeat from the cache within 60 s without calling Fastmail again", async () => {
    const fetchMock = stubFetch(() => new Response(multistatus(ics), { status: 207 }));

    const first = await call();
    const second = await call();

    expect([first.status, second.status]).toEqual([200, 200]);
    expect(await second.json()).toEqual(await first.json());
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("does not make a request wait for another one's lookup", async () => {
    let answerFirst = (_: Response) => {};
    const fetchMock = stubFetch(() => new Response(multistatus(ics), { status: 207 }));
    fetchMock.mockImplementationOnce(() => new Promise((resolve) => (answerFirst = resolve)));

    const first = call();
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const second = await call();
    answerFirst(new Response(multistatus(ics), { status: 207 }));

    expect(second.status).toBe(200);
    expect((await first).status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("answers every range from one lookup of all visible dates", async () => {
    const fetchMock = stubFetch(() => new Response(multistatus(ics), { status: 207 }));
    const slotsOf = async (start: string, end: string) => {
      const response = await call(`start=${start}&end=${end}`);
      expect(response.status).toBe(200);
      return ((await response.json()) as { slots: unknown[] }).slots;
    };

    // A month without events comes first, so a cached answer for it can't pass for November's.
    expect(await slotsOf("2026-12-01T00:00:00.000Z", "2027-01-01T00:00:00.000Z")).toEqual([]);
    for (const ms of ["000", "001", "002"]) {
      expect(await slotsOf(`2026-11-01T00:00:00.${ms}Z`, `2026-12-01T00:00:00.${ms}Z`)).toHaveLength(1);
    }
    expect(await slotsOf("2026-11-10T10:00:00.000Z", "2026-11-11T00:00:00.000Z")).toEqual([]);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(init.body).toMatch(/start="20261101T000000Z" end="20270202T/);
  });

  it(`says the calendar is unavailable, not free, after ${MAX_REQUESTS_PER_MINUTE} requests to Fastmail in a minute`, async () => {
    const fetchMock = stubFetch(() => new Response("", { status: 401 }));
    for (let i = 0; i < MAX_REQUESTS_PER_MINUTE; i++) await call();
    fetchMock.mockImplementation(async () => new Response(multistatus(ics), { status: 207 }));

    const refused = await call();

    expect(refused.status).toBe(503);
    expect(refused.headers.get("cache-control")).toBeNull();
    expect(await refused.json()).toEqual({ error: "The calendar is unavailable right now. Please try again in a minute." });
    expect(fetchMock).toHaveBeenCalledTimes(MAX_REQUESTS_PER_MINUTE);

    vi.setSystemTime(new Date("2026-11-01T12:01:00Z"));
    expect((await call()).status).toBe(200);
  });

  it("fetches again once the 60 s have passed", async () => {
    vi.setSystemTime(new Date("2026-11-05T12:00:00Z"));
    const fetchMock = stubFetch(() => new Response(multistatus(ics), { status: 207 }));

    await call();
    vi.setSystemTime(new Date("2026-11-05T12:00:59Z"));
    await call();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    vi.setSystemTime(new Date("2026-11-05T12:01:01Z"));
    await call();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("does not call a month free when it has no busy times but some event was unreadable", async () => {
    const broken = "<d:response><d:propstat><d:prop><cal:calendar-data>BEGIN:VCALENDAR\nnot ics</cal:calendar-data></d:prop><d:status>HTTP/1.1 200 OK</d:status></d:propstat></d:response>";
    stubFetch(() => new Response(multistatus(ics).replace("</d:multistatus>", `${broken}</d:multistatus>`), { status: 207 }));

    expect((await call()).status).toBe(200);
    const january = await call("start=2027-01-01T00:00:00.000Z&end=2027-02-01T00:00:00.000Z");
    expect(january.status).toBe(502);
    expect(await january.json()).toEqual({ error: "Calendar service returned an unexpected response" });
  });

  it("does not cache failures", async () => {
    const fetchMock = stubFetch(() => new Response("", { status: 401 }));

    expect((await call()).status).toBe(503);
    fetchMock.mockImplementation(async () => new Response(multistatus(ics), { status: 207 }));
    expect((await call()).status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});

describe("GET /api/calendar on Workers", () => {
  it("validates the query without compiling code at request time", async () => {
    // Build the request first: Node lazily loads undici, which reads `Function.prototype`.
    const request = new Request("http://localhost/api/calendar?start=nope&end=nope");
    vi.stubGlobal("Function", () => {
      throw new EvalError("Code generation from strings disallowed for this context");
    });

    const response = await app.handle(request);

    expect(response.status, await response.text()).toBe(400);
  });
});
