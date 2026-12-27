import { describe, expect, it } from "vitest";
import {
  getDayRange,
  getDaysInMonth,
  getLondonToday,
  getMonthRange,
  getSlotsForDay,
  getVisibleDates,
  getVisibleMonths,
  isVisibleDay,
  parseMonthQuery,
  parseTimezoneQuery,
  type TimeSlot,
} from "./dates";

describe("calendar dates", () => {
  it("parses ?month= and rejects anything else", () => {
    expect(parseMonthQuery("2026-11")).toEqual(new Date(2026, 10, 1));
    expect(parseMonthQuery("2026-13")).toBeNull();
    expect(parseMonthQuery("nope")).toBeNull();
    expect(parseMonthQuery(null)).toBeNull();
  });

  it("reads ?timezone= (or the old ?tz=) only when it is a real zone", () => {
    expect(parseTimezoneQuery(new URLSearchParams("timezone=Asia/Tokyo"))).toBe("Asia/Tokyo");
    expect(parseTimezoneQuery(new URLSearchParams("tz=Europe/London"))).toBe("Europe/London");
    expect(parseTimezoneQuery(new URLSearchParams("timezone=Mars/Olympus"))).toBeNull();
  });

  it("asks the API for the month plus a week either side", () => {
    expect(getMonthRange(new Date(2026, 10, 1))).toEqual({
      start: "2026-10-25T00:00:00.000Z",
      end: "2026-12-07T23:59:59.999Z",
    });
  });

  it("lays out whole Sunday-first weeks", () => {
    const days = getDaysInMonth(new Date(2026, 10, 1)); // 1 Nov 2026 is a Sunday

    expect(days).toHaveLength(35);
    expect(days[0]).toEqual({ date: new Date(2026, 10, 1), isCurrentMonth: true });
    expect(days.at(-1)).toEqual({ date: new Date(2026, 11, 5), isCurrentMonth: false });
  });

  it("uses the zone's midnight, DST included", () => {
    // 25 Oct 2026 in London is 25 hours long (BST ends).
    const { start, end } = getDayRange(new Date(2026, 9, 25), "Europe/London");
    expect(start.toISOString()).toBe("2026-10-24T23:00:00.000Z");
    expect(end.toISOString()).toBe("2026-10-26T00:00:00.000Z");
  });

  it.each([
    // The clocks go forward at midnight, so the day starts at 1:00.
    ["America/Havana", new Date(2027, 2, 14), "2027-03-14T05:00:00.000Z"],
    ["Atlantic/Azores", new Date(2027, 2, 28), "2027-03-28T01:00:00.000Z"],
    ["Africa/Cairo", new Date(2027, 3, 30), "2027-04-29T22:00:00.000Z"],
    // They go back over midnight, which happens twice: the day starts at the first.
    ["America/Havana", new Date(2026, 10, 1), "2026-11-01T04:00:00.000Z"],
  ])("starts the day at its first moment in %s", (zone, date, start) => {
    const dayBefore = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);

    expect(getDayRange(date, zone).start.toISOString()).toBe(start);
    expect(getDayRange(dayBefore, zone).end.toISOString()).toBe(start);
  });

  it("puts a slot on the day it falls on in the chosen zone and clips it to that day", () => {
    const evening: TimeSlot = { start: "2026-11-15T20:00:00.000Z", end: "2026-11-16T01:00:00.000Z", allDay: false };

    expect(getSlotsForDay([evening], new Date(2026, 10, 15), "Europe/London")).toEqual([
      { start: "2026-11-15T20:00:00.000Z", end: "2026-11-16T00:00:00.000Z" },
    ]);
    // 05:00-10:00 on the 16th in Tokyo; nothing on the 15th.
    expect(getSlotsForDay([evening], new Date(2026, 10, 15), "Asia/Tokyo")).toEqual([]);
    expect(getSlotsForDay([evening], new Date(2026, 10, 16), "Asia/Tokyo")).toHaveLength(1);
  });

  it("keeps all-day slots on their dates in every zone and lists them first", () => {
    const allDay: TimeSlot = {
      start: "2026-11-12T00:00:00.000Z",
      end: "2026-11-13T00:00:00.000Z",
      allDay: true,
      startDate: "2026-11-12",
      endDate: "2026-11-13",
    };
    const morning: TimeSlot = { start: "2026-11-12T09:00:00.000Z", end: "2026-11-12T10:00:00.000Z", allDay: false };

    for (const zone of ["Europe/London", "Asia/Tokyo", "America/Los_Angeles"]) {
      expect(getSlotsForDay([allDay], new Date(2026, 10, 12), zone), zone).toEqual([allDay]);
      expect(getSlotsForDay([allDay], new Date(2026, 10, 13), zone), zone).toEqual([]);
    }
    expect(getSlotsForDay([morning, allDay], new Date(2026, 10, 12), "Europe/London")[0]).toBe(allDay);
  });
});

describe("visible dates", () => {
  it.each([
    // Winter: London is on UTC.
    ["2026-12-24T23:59:59Z", "2026-12-24"],
    ["2026-12-25T00:00:00Z", "2026-12-25"],
    // Summer: London's day starts at 23:00 UTC.
    ["2027-06-30T22:59:59Z", "2027-06-30"],
    ["2027-06-30T23:00:00Z", "2027-07-01"],
    // The days the clocks change, both of which start in the old offset.
    ["2027-03-28T00:00:00Z", "2027-03-28"],
    ["2027-03-28T22:59:59Z", "2027-03-28"],
    ["2027-03-28T23:00:00Z", "2027-03-29"],
    ["2027-10-30T23:00:00Z", "2027-10-31"],
    ["2027-10-31T23:59:59Z", "2027-10-31"],
    ["2027-11-01T00:00:00Z", "2027-11-01"],
  ])("at %s it is %s in London", (now, today) => {
    expect(getLondonToday(new Date(now))).toBe(today);
  });

  it.each([
    ["2026-12-24", "2027-03-25", "2026-12-24T00:00:00.000Z", "2027-03-25T00:00:00.000Z"],
    // Ends in summer time, starts in winter time, and the other way round.
    ["2027-01-10", "2027-04-11", "2027-01-10T00:00:00.000Z", "2027-04-10T23:00:00.000Z"],
    ["2027-09-15", "2027-12-16", "2027-09-14T23:00:00.000Z", "2027-12-16T00:00:00.000Z"],
    // The last day is a day the clocks change: 23 and 25 hours long.
    ["2026-12-28", "2027-03-29", "2026-12-28T00:00:00.000Z", "2027-03-28T23:00:00.000Z"],
    ["2027-07-31", "2027-11-01", "2027-07-30T23:00:00.000Z", "2027-11-01T00:00:00.000Z"],
    // Three months on is a shorter month, leap years included.
    ["2026-11-30", "2027-03-01", "2026-11-30T00:00:00.000Z", "2027-03-01T00:00:00.000Z"],
    ["2027-11-30", "2028-03-01", "2027-11-30T00:00:00.000Z", "2028-03-01T00:00:00.000Z"],
    ["2027-11-29", "2028-03-01", "2027-11-29T00:00:00.000Z", "2028-03-01T00:00:00.000Z"],
  ])("from %s it shows the dates before %s", (today, until, start, end) => {
    const visible = getVisibleDates(today);

    expect(visible).toEqual({ first: today, until, start: new Date(start), end: new Date(end) });
  });

  it("offers the months that have a visible day", () => {
    expect(getVisibleMonths(getVisibleDates("2026-12-24"), "Europe/London")).toEqual({ first: new Date(2026, 11, 1), last: new Date(2027, 2, 1) });
    // `until` is 1 March, so February is the last month.
    expect(getVisibleMonths(getVisibleDates("2026-11-30"), "Europe/London")).toEqual({ first: new Date(2026, 10, 1), last: new Date(2027, 1, 1) });
    // The last day is 1 March, which zones behind London don't show.
    const visible = getVisibleDates("2026-12-01");
    expect(getVisibleMonths(visible, "Europe/London").last).toEqual(new Date(2027, 2, 1));
    expect(getVisibleMonths(visible, "America/New_York").last).toEqual(new Date(2027, 1, 1));
  });

  it("shows the same dates in every zone, except a last day that London's midnight cuts short", () => {
    const visible = getVisibleDates("2026-12-24");
    const shown = (zone: string) =>
      [new Date(2026, 11, 23), new Date(2026, 11, 24), new Date(2027, 2, 23), new Date(2027, 2, 24), new Date(2027, 2, 25)].map((date) =>
        isVisibleDay(date, visible, zone),
      );

    expect(shown("Europe/London")).toEqual([false, true, true, true, false]);
    expect(shown("Asia/Tokyo")).toEqual([false, true, true, true, false]);
    expect(shown("America/Los_Angeles")).toEqual([false, true, true, false, false]);
  });
});
