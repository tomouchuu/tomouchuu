import { describe, expect, it } from "vitest";
import {
  getDayRange,
  getDaysInMonth,
  getMonthRange,
  getSlotsForDay,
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
