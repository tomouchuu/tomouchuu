import { readFileSync } from "node:fs";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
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
  if (!slots) throw new Error("not a calendar reply");
  for (const slot of slots) {
    for (const key of Object.keys(slot)) expect(ALLOWED_KEYS).toContain(key);
  }
  return slots;
};

const timed = (start: string, end: string): TimeSlot => ({ start, end, allDay: false });

// Cloudflare Workers always run in UTC. The ISO form of all-day slots follows
// the process time zone, so pin it to match production.
beforeAll(() => {
  process.env.TZ = "UTC";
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

  it.each(['<d:multistatus xmlns:d="DAV:"/>', "<multistatus></multistatus>"])("returns no slots for a reply without events: %s", (body) => {
    expect(parse(body, "2026-11-01T00:00:00Z", "2026-12-01T00:00:00Z")).toEqual([]);
  });

  it.each([
    ["an empty body", ""],
    ["another XML document", '<d:error xmlns:d="DAV:"/>'],
    ["a maintenance page", "<!doctype html><html><body><h1>Down for maintenance</h1></body></html>"],
    ["plain text", "Service unavailable"],
    ["events without their data", '<d:multistatus xmlns:d="DAV:"><d:response><d:href>/1.ics</d:href></d:response></d:multistatus>'],
    [
      "an incomplete reply",
      report(vcalendar(vevent("ok", "DTSTART:20261110T090000Z", "DTEND:20261110T100000Z"))).replace(
        "</d:multistatus>",
        "<d:response><d:href>/</d:href><d:status>HTTP/1.1 507 Insufficient Storage</d:status></d:response></d:multistatus>"
      )
    ]
  ])("does not read %s as a calendar without events", (_label, body) => {
    expect(parseSlots(body, new Date("2026-11-01T00:00:00Z"), new Date("2026-12-01T00:00:00Z"))).toBeUndefined();
  });

  it("does not read a calendar as empty when every event is unreadable", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const body = report("BEGIN:VCALENDAR\nthis is not ics");
    expect(parseSlots(body, new Date("2026-11-01T00:00:00Z"), new Date("2026-12-01T00:00:00Z"))).toBeUndefined();
  });

  it("ignores an event deleted while the server was answering", () => {
    const gone =
      '<d:multistatus xmlns:d="DAV:"><d:response><d:href>/1.ics</d:href><d:status>HTTP/1.1 404 Not Found</d:status></d:response></d:multistatus>';
    expect(parse(gone, "2026-11-01T00:00:00Z", "2026-12-01T00:00:00Z")).toEqual([]);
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

  it("gives no busy time for a timed event without a length", () => {
    const xml = report(
      vcalendar(vevent("no-end", "DTSTART:20261110T090000Z")),
      vcalendar(vevent("same-end", "DTSTART:20261111T090000Z", "DTEND:20261111T090000Z")),
      vcalendar(vevent("all-day", "DTSTART;VALUE=DATE:20261112"))
    );

    const slots = parse(xml, "2026-11-01T00:00:00Z", "2026-12-01T00:00:00Z");
    expect(slots.map((slot) => slot.startDate)).toEqual(["2026-11-12"]);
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

  it("gives no answer when a series has too many repeats to follow, whatever else is busy", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const xml = report(
      vcalendar(vevent("hourly", "DTSTART:20250101T000000Z", "DTEND:20250101T003000Z", "RRULE:FREQ=HOURLY")),
      vcalendar(vevent("once", "DTSTART:20261202T090000Z", "DTEND:20261202T100000Z"))
    );

    expect(parseSlots(xml, new Date("2026-12-01T00:00:00Z"), new Date("2026-12-08T00:00:00Z"))).toBeUndefined();
  });
});

describe("parseSlots: extra dates and the end of a series", () => {
  const utc = ["DTSTART:20261102T090000Z", "DTEND:20261102T100000Z"];
  const newYork = ["DTSTART;TZID=America/New_York:20261102T200000", "DTEND;TZID=America/New_York:20261102T210000"];
  const times = (...props: string[]) =>
    parse(report(vcalendar(vevent("extra", ...props))), "2026-11-01T00:00:00Z", "2026-12-01T00:00:00Z").map(
      ({ start, end }) => `${start.slice(8, 16)} to ${end.slice(8, 16)}`
    );

  it("counts the event's own start as the first of its listed dates, once", () => {
    const all = ["02T09:00 to 02T10:00", "05T09:00 to 05T10:00", "07T09:00 to 07T10:00"];
    expect(times(...utc, "RDATE:20261107T090000Z,20261105T090000Z")).toEqual(all);
    expect(times(...utc, "RDATE:20261102T090000Z,20261105T090000Z,20261107T090000Z")).toEqual(all);
    expect(times(...utc, "RDATE:20261105T090000Z,20261107T090000Z", "EXDATE:20261102T090000Z")).toEqual(all.slice(1));
    expect(times("DTSTART;VALUE=DATE:20261102", "RDATE;VALUE=DATE:20261105")).toEqual([
      "02T00:00 to 03T00:00",
      "05T00:00 to 06T00:00"
    ]);
  });

  it("shows a date once when it is listed and also given by the rule", () => {
    expect(times(...utc, "RRULE:FREQ=DAILY;COUNT=2", "RDATE:20261103T090000Z")).toEqual([
      "02T09:00 to 02T10:00",
      "03T09:00 to 03T10:00"
    ]);
  });

  it("shows a day listed without a time at the event's usual time, once", () => {
    expect(times(...newYork, "RDATE;VALUE=DATE:20261105")).toEqual(["03T01:00 to 03T02:00", "06T01:00 to 06T02:00"]);
    expect(times(...utc, "RDATE;VALUE=DATE:20261105,20261106", "EXDATE;VALUE=DATE:20261106")).toEqual([
      "02T09:00 to 02T10:00",
      "05T09:00 to 05T10:00"
    ]);
    const midnight = ["DTSTART:20261102T000000Z", "DTEND:20261102T010000Z", "RRULE:FREQ=DAILY;COUNT=2"];
    expect(times(...midnight, "RDATE;VALUE=DATE:20261103", "RDATE:20261103T000000Z")).toEqual([
      "02T00:00 to 02T01:00",
      "03T00:00 to 03T01:00"
    ]);
  });

  it("leaves out a removed date that is listed and also given by the rule or the start", () => {
    expect(times(...utc, "RDATE:20261102T090000Z,20261105T090000Z", "EXDATE:20261102T090000Z")).toEqual(["05T09:00 to 05T10:00"]);
    expect(times(...utc, "RRULE:FREQ=DAILY;COUNT=2", "RDATE:20261103T090000Z", "EXDATE:20261103T090000Z")).toEqual([
      "02T09:00 to 02T10:00"
    ]);
    expect(times(...utc, "RRULE:FREQ=DAILY;COUNT=2", "RDATE:20261103T090000Z", "EXDATE;VALUE=DATE:20261103")).toEqual([
      "02T09:00 to 02T10:00"
    ]);
  });

  it("doesn't let a short period cut a longer busy time that starts with it", () => {
    const shown = times(...utc, "RRULE:FREQ=DAILY;COUNT=2", "RDATE;VALUE=PERIOD:20261103T090000Z/PT3H,20261103T090000Z/PT15M");
    expect(shown).toContain("03T09:00 to 03T10:00");
    expect(shown).toContain("03T09:00 to 03T12:00");
  });

  it("counts real hours when the clocks change during an event or a period", () => {
    const start = "TZID=Europe/London:20270328T003000";
    const slots = (...props: string[]) =>
      parse(report(vcalendar(vevent("length", ...props))), "2027-03-28T00:00:00Z", "2027-03-30T00:00:00Z");
    const threeHours = [timed("2027-03-28T00:30:00.000Z", "2027-03-28T03:30:00.000Z")];

    expect(slots(`DTSTART;${start}`, "DURATION:PT3H")).toEqual(threeHours);
    expect(slots("DTSTART;TZID=Europe/London:20270327T003000", "DURATION:PT3H", "RRULE:FREQ=DAILY;COUNT=2")).toEqual(threeHours);
    expect(slots("DTSTART:20261102T090000Z", "DTEND:20261102T100000Z", `RDATE;VALUE=PERIOD;${start}/PT3H`)).toEqual(threeHours);
    // A day is until the same time tomorrow, here 23 hours.
    expect(slots(`DTSTART;${start}`, "DURATION:P1D")).toEqual([timed("2027-03-28T00:30:00.000Z", "2027-03-28T23:30:00.000Z")]);
  });

  it("gives a listed period its own length and keeps the other repeats", () => {
    const periods = "RDATE;VALUE=PERIOD:20261105T110000Z/PT3H,20261103T110000Z/20261103T113000Z";
    expect(times(...utc, "RRULE:FREQ=WEEKLY;COUNT=2", "RDATE:20261104T090000Z", periods)).toEqual([
      "02T09:00 to 02T10:00",
      "03T11:00 to 03T11:30",
      "04T09:00 to 04T10:00",
      "05T11:00 to 05T14:00",
      "09T09:00 to 09T10:00"
    ]);
    expect(times(...utc, periods, "EXDATE:20261105T110000Z")).toEqual(["02T09:00 to 02T10:00", "03T11:00 to 03T11:30"]);
  });

  it("reads a listed period in the event's zone when it names none", () => {
    expect(times(...newYork, "RDATE;VALUE=PERIOD:20261105T200000/PT3H")).toEqual([
      "03T01:00 to 03T02:00",
      "06T01:00 to 06T04:00"
    ]);
  });

  it("includes the whole last day of a timed series that ends on a date", () => {
    expect(times(...utc, "RRULE:FREQ=DAILY;UNTIL=20261104").at(-1)).toBe("04T09:00 to 04T10:00");
    // 20:00 on the 4th in New York is already the 5th in UTC.
    expect(times(...newYork, "RRULE:FREQ=DAILY;UNTIL=20261104").at(-1)).toBe("05T01:00 to 05T02:00");
  });
});

describe("parseSlots: changed repeats", () => {
  const november = ["2026-11-01T00:00:00Z", "2026-12-01T00:00:00Z"] as const;
  /** Every Monday 09:00-10:00 from 2 November 2026, five of them in that month. */
  const series = (...props: string[]) =>
    vevent("series", "DTSTART:20261102T090000Z", "DTEND:20261102T100000Z", "RRULE:FREQ=WEEKLY", ...props);
  const change = (repeat: string, start: string, end: string, ...props: string[]) =>
    vevent("series", `RECURRENCE-ID${repeat}`, `DTSTART:${start}`, `DTEND:${end}`, ...props);
  const starts = (...vevents: string[]) =>
    parse(report(vcalendar(...vevents)), ...november).map((slot) => slot.start.slice(0, 16));

  it("keeps the later repeats when one is moved past the range", () => {
    expect(starts(series(), change(":20261109T090000Z", "20270115T090000Z", "20270115T100000Z"))).toEqual([
      "2026-11-02T09:00",
      "2026-11-16T09:00",
      "2026-11-23T09:00",
      "2026-11-30T09:00"
    ]);
  });

  it("shows a repeat moved into the range from later", () => {
    expect(starts(series(), change(":20261214T090000Z", "20261112T150000Z", "20261112T160000Z"))).toEqual([
      "2026-11-02T09:00",
      "2026-11-09T09:00",
      "2026-11-12T15:00",
      "2026-11-16T09:00",
      "2026-11-23T09:00",
      "2026-11-30T09:00"
    ]);
  });

  it("shows an invitation to a single date of a series", () => {
    expect(starts(change(":20261109T090000Z", "20261109T090000Z", "20261109T100000Z"))).toEqual(["2026-11-09T09:00"]);
  });

  it("shows only the busy repeat of a free series", () => {
    const busy = change(":20261109T090000Z", "20261109T090000Z", "20261109T100000Z", "TRANSP:OPAQUE");
    expect(starts(series("TRANSP:TRANSPARENT"), busy)).toEqual(["2026-11-09T09:00"]);
  });

  it("shows a moved repeat once when its RECURRENCE-ID has no time zone", () => {
    const tokyo = [
      "BEGIN:VTIMEZONE",
      "TZID:Asia/Tokyo",
      "BEGIN:STANDARD",
      "DTSTART:19700101T000000",
      "TZOFFSETFROM:+0900",
      "TZOFFSETTO:+0900",
      "END:STANDARD",
      "END:VTIMEZONE"
    ].join("\n");
    const zoned = vevent(
      "zoned",
      "DTSTART;TZID=Asia/Tokyo:20261102T090000",
      "DTEND;TZID=Asia/Tokyo:20261102T100000",
      "RRULE:FREQ=WEEKLY;COUNT=2"
    );
    const moved = vevent(
      "zoned",
      "RECURRENCE-ID:20261109T090000",
      "DTSTART;TZID=Asia/Tokyo:20261110T090000",
      "DTEND;TZID=Asia/Tokyo:20261110T100000"
    );
    expect(starts(tokyo, zoned, moved)).toEqual(["2026-11-02T00:00", "2026-11-10T00:00"]);
  });

  it("leaves out a changed repeat that was then removed from the series", () => {
    const removed = change(":20261109T090000Z", "20261110T090000Z", "20261110T100000Z");
    expect(starts(series("EXDATE:20261109T090000Z"), removed)).toEqual([
      "2026-11-02T09:00",
      "2026-11-16T09:00",
      "2026-11-23T09:00",
      "2026-11-30T09:00"
    ]);
  });

  it("follows a change to all later repeats, including one that starts earlier because of it", () => {
    // From 23 November on, each repeat is two days earlier: 7 December's is on the 5th, 30 November's on the 28th.
    const earlier = change(";RANGE=THISANDFUTURE:20261123T090000Z", "20261121T090000Z", "20261121T100000Z");
    expect(starts(series(), earlier)).toEqual([
      "2026-11-02T09:00",
      "2026-11-09T09:00",
      "2026-11-16T09:00",
      "2026-11-21T09:00",
      "2026-11-28T09:00"
    ]);
    const muchEarlier = change(";RANGE=THISANDFUTURE:20261123T090000Z", "20261113T090000Z", "20261113T100000Z");
    expect(starts(series(), muchEarlier)).toEqual([
      "2026-11-02T09:00",
      "2026-11-09T09:00",
      "2026-11-13T09:00",
      "2026-11-16T09:00",
      "2026-11-20T09:00",
      "2026-11-27T09:00"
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

describe("parseSlots: times without a usable zone", () => {
  const autumn = ["2026-10-01T00:00:00Z", "2026-11-01T00:00:00Z"] as const;
  const spring = ["2027-03-01T00:00:00Z", "2027-04-01T00:00:00Z"] as const;
  const nineToTen = (uid: string, param: string, date: string) =>
    vevent(uid, `DTSTART${param}:${date}T090000`, `DTEND${param}:${date}T100000`);

  it.each([
    ["no zone", ""],
    ["a zone the reply doesn't define", ";TZID=Europe/London"],
    ["a zone nobody knows", ";TZID=Somewhere/Else"]
  ])("reads %s as London time on both sides of a clock change", (_label, param) => {
    const days = (...dates: string[]) => report(vcalendar(...dates.map((date) => nineToTen(date, param, date))));

    expect(parse(days("20261024", "20261025"), ...autumn)).toEqual([
      timed("2026-10-24T08:00:00.000Z", "2026-10-24T09:00:00.000Z"), // BST
      timed("2026-10-25T09:00:00.000Z", "2026-10-25T10:00:00.000Z") // GMT
    ]);
    expect(parse(days("20270327", "20270328"), ...spring)).toEqual([
      timed("2027-03-27T09:00:00.000Z", "2027-03-27T10:00:00.000Z"), // GMT
      timed("2027-03-28T08:00:00.000Z", "2027-03-28T09:00:00.000Z") // BST
    ]);
  });

  it("reads another zone the reply doesn't define as that zone, not London", () => {
    const newYork = nineToTen("ny", ";TZID=America/New_York", "20270705");
    expect(parse(report(vcalendar(newYork)), "2027-07-01T00:00:00Z", "2027-08-01T00:00:00Z")).toEqual([
      timed("2027-07-05T13:00:00.000Z", "2027-07-05T14:00:00.000Z")
    ]);
  });

  it("prefers the reply's own definition of a zone", () => {
    const zone = [
      "BEGIN:VTIMEZONE",
      "TZID:Asia/Tokyo",
      "BEGIN:STANDARD",
      "DTSTART:19700101T000000",
      "TZOFFSETFROM:+0300",
      "TZOFFSETTO:+0300",
      "END:STANDARD",
      "END:VTIMEZONE"
    ].join("\n");
    expect(parse(report(vcalendar(zone, nineToTen("own", ";TZID=Asia/Tokyo", "20270327"))), ...spring)).toEqual([
      timed("2027-03-27T06:00:00.000Z", "2027-03-27T07:00:00.000Z")
    ]);
  });

  it("reads an end or a removed repeat without a zone in the zone the event starts in", () => {
    const july = ["2027-07-01T00:00:00Z", "2027-08-01T00:00:00Z"] as const;
    const utc = vevent("utc", "DTSTART:20270705T090000Z", "DTEND:20270705T100000");
    expect(parse(report(vcalendar(utc)), ...july)).toEqual([timed("2027-07-05T09:00:00.000Z", "2027-07-05T10:00:00.000Z")]);

    const newYork = vevent(
      "ny",
      "DTSTART;TZID=America/New_York:20270705T090000",
      "DTEND:20270705T100000",
      "RRULE:FREQ=DAILY;COUNT=2",
      "EXDATE:20270706T090000"
    );
    expect(parse(report(vcalendar(newYork)), ...july)).toEqual([timed("2027-07-05T13:00:00.000Z", "2027-07-05T14:00:00.000Z")]);
  });

  it("keeps an event's length in the hour the clocks skip", () => {
    const night = vevent("night", "DTSTART:20270328T013000", "DTEND:20270328T023000");
    expect(parse(report(vcalendar(night)), ...spring)).toEqual([timed("2027-03-28T00:30:00.000Z", "2027-03-28T01:30:00.000Z")]);
  });

  it.each(["DTSTART:20270702", "DTSTART:20270702T1"])("keeps the rest of a series when a changed repeat is unreadable: %s", (broken) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const series = vevent("s", "DTSTART:20270701T090000Z", "DTEND:20270701T100000Z", "RRULE:FREQ=DAILY;COUNT=3");
    const changed = vevent("s", "RECURRENCE-ID:20270702T090000Z", broken, "DTEND:20270702T120000Z");
    const slots = parseSlots(
      report(vcalendar(series, changed), vcalendar(vevent("ok", "DTSTART:20270710T090000Z", "DTEND:20270710T100000Z"))),
      new Date("2027-07-01T00:00:00Z"),
      new Date("2027-08-01T00:00:00Z")
    );
    expect(slots?.map((slot) => slot.start)).toEqual(expect.arrayContaining(["2027-07-01T09:00:00.000Z", "2027-07-03T09:00:00.000Z"]));
  });

  it("repeats at the same London time across a clock change", () => {
    const daily = vevent(
      "daily",
      "DTSTART:20270326T090000",
      "DTEND:20270326T100000",
      "RRULE:FREQ=DAILY;COUNT=5",
      "EXDATE:20270329T090000"
    );
    expect(parse(report(vcalendar(daily)), ...spring).map((slot) => slot.start)).toEqual([
      "2027-03-26T09:00:00.000Z",
      "2027-03-27T09:00:00.000Z",
      "2027-03-28T08:00:00.000Z",
      "2027-03-30T08:00:00.000Z"
    ]);
  });

  it.each([
    ["in UTC", ";TZID=Europe/London", "20270702T080000Z"],
    ["without a zone", "", "20270702T090000"],
    ["just before the next repeat", "", "20270703T083000"]
  ])("keeps the last repeat, and no more, when the rule's end is %s", (_label, param, until) => {
    const daily = vevent(
      "daily",
      `DTSTART${param}:20270701T090000`,
      `DTEND${param}:20270701T100000`,
      `RRULE:FREQ=DAILY;UNTIL=${until}`
    );
    expect(parse(report(vcalendar(daily)), "2027-07-01T00:00:00Z", "2027-08-01T00:00:00Z")).toEqual([
      timed("2027-07-01T08:00:00.000Z", "2027-07-01T09:00:00.000Z"),
      timed("2027-07-02T08:00:00.000Z", "2027-07-02T09:00:00.000Z")
    ]);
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
  });
});
