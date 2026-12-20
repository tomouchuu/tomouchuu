import { readFileSync } from "node:fs";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { parseSlots, type TimeSlot } from "./caldav";

const fixture = (name: string) =>
  readFileSync(new URL(`./fixtures/${name}`, import.meta.url), "utf8");

const escapeXml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Wraps each ICS body in its own response of a CalDAV REPORT multistatus. */
const report = (...calendars: string[]) => `<?xml version="1.0" encoding="utf-8"?>
<d:multistatus xmlns:d="DAV:" xmlns:cal="urn:ietf:params:xml:ns:caldav">
${calendars
  .map(
    (ics, i) => `  <d:response>
    <d:href>/dav/calendars/user/me/default/${i}.ics</d:href>
    <d:propstat>
      <d:prop>
        <d:getetag>"${i}"</d:getetag>
        <cal:calendar-data>${escapeXml(ics)}</cal:calendar-data>
      </d:prop>
      <d:status>HTTP/1.1 200 OK</d:status>
    </d:propstat>
  </d:response>`
  )
  .join("\n")}
</d:multistatus>`;

const vcalendar = (...vevents: string[]) =>
  ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//test//EN", ...vevents, "END:VCALENDAR"].join(
    "\n"
  );

const vevent = (uid: string, ...props: string[]) =>
  ["BEGIN:VEVENT", `UID:${uid}`, "DTSTAMP:20261001T000000Z", ...props, "END:VEVENT"].join("\n");

const ALLOWED_KEYS = new Set(["start", "end", "allDay", "startDate", "endDate"]);

/** Parses a REPORT body and checks every slot carries times only. */
const parse = (xml: string, start: string, end: string): TimeSlot[] => {
  const slots = parseSlots(xml, new Date(start), new Date(end));
  for (const slot of slots) {
    for (const key of Object.keys(slot)) expect(ALLOWED_KEYS).toContain(key);
  }
  return slots;
};

const timed = (start: string, end: string): TimeSlot => ({ start, end, allDay: false });

// Cloudflare Workers always run in UTC. Floating times (and the ISO form of
// all-day slots) follow the process time zone, so pin it to match production.
const originalTz = process.env.TZ;
beforeAll(() => {
  process.env.TZ = "UTC";
});
afterAll(() => {
  process.env.TZ = originalTz;
});
afterEach(() => {
  process.env.TZ = "UTC";
  vi.restoreAllMocks();
});

describe("parseSlots: REPORT XML", () => {
  it("reads every 200 response, skips failed propstats and sorts by start", () => {
    const slots = parse(fixture("report.xml"), "2026-11-01T00:00:00Z", "2026-12-01T00:00:00Z");

    expect(slots).toEqual([
      timed("2026-11-10T09:00:00.000Z", "2026-11-10T10:00:00.000Z"),
      // calendar-data with attributes and XML entities in its text
      timed("2026-11-12T13:00:00.000Z", "2026-11-12T14:00:00.000Z")
    ]);
  });

  it("returns no slots for an empty or unexpected body", () => {
    const range = ["2026-11-01T00:00:00Z", "2026-12-01T00:00:00Z"] as const;
    expect(parse('<d:multistatus xmlns:d="DAV:"/>', ...range)).toEqual([]);
    expect(parse('<d:error xmlns:d="DAV:"/>', ...range)).toEqual([]);
    expect(parse("", ...range)).toEqual([]);
  });

  it("accepts CRLF line endings and folded lines", () => {
    const ics = vcalendar(
      vevent(
        "crlf",
        "DTSTART:20261110T090000Z",
        "DTEND:20261110T100000Z",
        "DESCRIPTION:a long line that the server\n  folded onto a second line"
      )
    ).replace(/\n/g, "\r\n");

    expect(parse(report(ics), "2026-11-01T00:00:00Z", "2026-12-01T00:00:00Z")).toEqual([
      timed("2026-11-10T09:00:00.000Z", "2026-11-10T10:00:00.000Z")
    ]);
  });

  it("logs and skips a broken calendar without dropping the others", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const good = vcalendar(vevent("ok", "DTSTART:20261110T090000Z", "DTEND:20261110T100000Z"));

    const slots = parse(
      report("BEGIN:VCALENDAR\nthis is not ics", good),
      "2026-11-01T00:00:00Z",
      "2026-12-01T00:00:00Z"
    );

    expect(slots).toEqual([timed("2026-11-10T09:00:00.000Z", "2026-11-10T10:00:00.000Z")]);
    expect(error).toHaveBeenCalledOnce();
  });
});

describe("parseSlots: busy or free", () => {
  it("drops transparent and cancelled events", () => {
    const xml = report(
      vcalendar(
        vevent("busy", "DTSTART:20261110T090000Z", "DTEND:20261110T100000Z", "TRANSP:OPAQUE"),
        vevent("free", "DTSTART:20261110T110000Z", "DTEND:20261110T120000Z", "TRANSP:TRANSPARENT"),
        vevent(
          "cancelled",
          "DTSTART:20261110T130000Z",
          "DTEND:20261110T140000Z",
          "STATUS:CANCELLED"
        ),
        vevent(
          "tentative",
          "DTSTART:20261110T150000Z",
          "DTEND:20261110T160000Z",
          "STATUS:TENTATIVE"
        )
      )
    );

    expect(parse(xml, "2026-11-01T00:00:00Z", "2026-12-01T00:00:00Z")).toEqual([
      timed("2026-11-10T09:00:00.000Z", "2026-11-10T10:00:00.000Z"),
      timed("2026-11-10T15:00:00.000Z", "2026-11-10T16:00:00.000Z")
    ]);
  });

  it("keeps events overlapping the range edges whole and drops ones only touching them", () => {
    const xml = report(
      vcalendar(
        vevent("ends-at-start", "DTSTART:20261031T230000Z", "DTEND:20261101T000000Z"),
        vevent("straddles-start", "DTSTART:20261031T233000Z", "DTEND:20261101T003000Z"),
        vevent("straddles-end", "DTSTART:20261130T233000Z", "DTEND:20261201T003000Z"),
        vevent("starts-at-end", "DTSTART:20261201T000000Z", "DTEND:20261201T010000Z")
      )
    );

    expect(parse(xml, "2026-11-01T00:00:00Z", "2026-12-01T00:00:00Z")).toEqual([
      timed("2026-10-31T23:30:00.000Z", "2026-11-01T00:30:00.000Z"),
      timed("2026-11-30T23:30:00.000Z", "2026-12-01T00:30:00.000Z")
    ]);
  });
});

describe("parseSlots: all-day events", () => {
  it("marks all-day events and gives inclusive start / exclusive end dates", () => {
    const slots = parse(
      report(fixture("all-day.ics")),
      "2026-11-01T00:00:00Z",
      "2026-12-01T00:00:00Z"
    );

    expect(slots).toEqual([
      {
        start: "2026-11-10T00:00:00.000Z",
        end: "2026-11-11T00:00:00.000Z",
        allDay: true,
        startDate: "2026-11-10",
        endDate: "2026-11-11"
      },
      // No DTEND means a one-day event (RFC 5545).
      {
        start: "2026-11-12T00:00:00.000Z",
        end: "2026-11-13T00:00:00.000Z",
        allDay: true,
        startDate: "2026-11-12",
        endDate: "2026-11-13"
      },
      // Runs past the end of November into December.
      {
        start: "2026-11-30T00:00:00.000Z",
        end: "2026-12-02T00:00:00.000Z",
        allDay: true,
        startDate: "2026-11-30",
        endDate: "2026-12-02"
      }
    ]);
  });

  it("includes an all-day event from the previous month that runs into the range", () => {
    const slots = parse(
      report(fixture("all-day.ics")),
      "2026-12-01T00:00:00Z",
      "2027-01-01T00:00:00Z"
    );

    expect(slots.map((s) => [s.startDate, s.endDate])).toEqual([["2026-11-30", "2026-12-02"]]);
  });

  it("keeps all-day dates fixed whatever the process time zone", () => {
    process.env.TZ = "America/New_York";

    const slots = parse(
      report(fixture("all-day.ics")),
      "2026-11-01T00:00:00Z",
      "2026-12-01T00:00:00Z"
    );

    // The ISO instants shift with local time, but the dates the UI uses do not.
    expect(slots.map((s) => [s.allDay, s.startDate, s.endDate])).toEqual([
      [true, "2026-11-10", "2026-11-11"],
      [true, "2026-11-12", "2026-11-13"],
      [true, "2026-11-30", "2026-12-02"]
    ]);
  });

  it("expands a recurring all-day event on the last day of each month", () => {
    const slots = parse(
      report(fixture("month-end.ics")),
      "2027-01-01T00:00:00Z",
      "2027-05-01T00:00:00Z"
    );

    expect(slots.map((s) => [s.allDay, s.startDate, s.endDate])).toEqual([
      [true, "2027-01-31", "2027-02-01"],
      [true, "2027-02-28", "2027-03-01"],
      [true, "2027-03-31", "2027-04-01"],
      [true, "2027-04-30", "2027-05-01"]
    ]);
  });
});

describe("parseSlots: recurring events", () => {
  it("applies EXDATE and overrides, and skips free or cancelled occurrences", () => {
    const slots = parse(
      report(fixture("recurring.ics")),
      "2026-10-15T00:00:00Z",
      "2026-12-01T00:00:00Z"
    );

    expect(slots).toEqual([
      // Oct 6 and 13 are before the range.
      timed("2026-10-20T10:00:00.000Z", "2026-10-20T11:00:00.000Z"),
      timed("2026-10-27T10:00:00.000Z", "2026-10-27T11:00:00.000Z"),
      // Nov 3 override is transparent; Nov 10 is an EXDATE.
      // Nov 17 is moved to Wednesday afternoon.
      timed("2026-11-18T14:00:00.000Z", "2026-11-18T15:00:00.000Z")
      // Nov 24 override is cancelled; Dec 1 starts at the range end.
    ]);
  });

  it("stops expanding an endless rule at the end of the range", () => {
    const slots = parse(
      report(
        vcalendar(
          vevent(
            "daily",
            "DTSTART:20200101T080000Z",
            "DTEND:20200101T081500Z",
            "RRULE:FREQ=DAILY"
          )
        )
      ),
      "2026-11-01T00:00:00Z",
      "2026-11-04T00:00:00Z"
    );

    expect(slots).toEqual([
      timed("2026-11-01T08:00:00.000Z", "2026-11-01T08:15:00.000Z"),
      timed("2026-11-02T08:00:00.000Z", "2026-11-02T08:15:00.000Z"),
      timed("2026-11-03T08:00:00.000Z", "2026-11-03T08:15:00.000Z")
    ]);
  });
});

describe("parseSlots: time zones across DST", () => {
  it("converts London times to UTC across the October clock change", () => {
    const slots = parse(
      report(fixture("dst-autumn.ics")),
      "2026-10-01T00:00:00Z",
      "2026-11-01T00:00:00Z"
    );

    expect(slots).toEqual([
      // 09:00 BST
      timed("2026-10-23T08:00:00.000Z", "2026-10-23T09:00:00.000Z"),
      // 22:00 BST to 02:00 GMT: five real hours, not four
      timed("2026-10-24T21:00:00.000Z", "2026-10-25T02:00:00.000Z"),
      // 09:00 GMT, same wall-clock time a week later
      timed("2026-10-30T09:00:00.000Z", "2026-10-30T10:00:00.000Z")
    ]);
  });

  it("converts London times to UTC across the March clock change", () => {
    const slots = parse(
      report(fixture("dst-spring.ics")),
      "2027-03-01T00:00:00Z",
      "2027-04-01T00:00:00Z"
    );

    expect(slots).toEqual([
      // 09:00 GMT
      timed("2027-03-27T09:00:00.000Z", "2027-03-27T09:30:00.000Z"),
      // 23:00 GMT to 03:00 BST: three real hours, not four
      timed("2027-03-27T23:00:00.000Z", "2027-03-28T02:00:00.000Z"),
      // 09:00 BST
      timed("2027-03-28T08:00:00.000Z", "2027-03-28T08:30:00.000Z"),
      timed("2027-03-29T08:00:00.000Z", "2027-03-29T08:30:00.000Z")
    ]);
  });

  it("gives the same instants whatever the process time zone", () => {
    const range = ["2026-10-01T00:00:00Z", "2026-11-01T00:00:00Z"] as const;
    const inUtc = parse(report(fixture("dst-autumn.ics")), ...range);

    process.env.TZ = "Pacific/Auckland";
    expect(parse(report(fixture("dst-autumn.ics")), ...range)).toEqual(inUtc);
  });
});

describe("parseSlots: privacy", () => {
  it("never lets event details into the busy/free output", () => {
    const slots = parse(
      report(fixture("private-details.ics")),
      "2026-11-01T00:00:00Z",
      "2026-12-01T00:00:00Z"
    );

    expect(slots).toEqual([
      timed("2026-11-09T15:00:00.000Z", "2026-11-09T16:00:00.000Z"),
      timed("2026-11-16T17:00:00.000Z", "2026-11-16T18:00:00.000Z")
    ]);

    const output = JSON.stringify(slots);
    for (const leak of [
      "Secret",
      "therapy",
      "Baker Street",
      "documents",
      "secret.example",
      "secret-uid",
      "mailto:"
    ]) {
      expect(output).not.toContain(leak);
    }
  });
});
