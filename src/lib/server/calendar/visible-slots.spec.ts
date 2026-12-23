import { describe, expect, it } from "vitest";
import { getVisibleDates } from "#lib/calendar/dates.ts";
import type { TimeSlot } from "./caldav";
import { visibleSlots } from "./visible-slots";

const timed = (start: string, end: string): TimeSlot => ({ start: `${start}:00.000Z`, end: `${end}:00.000Z`, allDay: false });
const allDay = (startDate: string, endDate: string): TimeSlot => ({
  start: `${startDate}T00:00:00.000Z`,
  end: `${endDate}T00:00:00.000Z`,
  allDay: true,
  startDate,
  endDate,
});

describe("visibleSlots", () => {
  // Summer time at both ends: 1 July (from 23:00 UTC on 30 June) to 1 October (until 23:00 UTC).
  const visible = getVisibleDates("2027-07-01");

  it("keeps slots inside the dates, touching their edges included", () => {
    const slots = [timed("2027-06-30T23:00", "2027-07-01T01:00"), allDay("2027-07-01", "2027-07-02"), allDay("2027-10-01", "2027-10-02"), timed("2027-10-01T22:00", "2027-10-01T23:00")];

    expect(visibleSlots(slots, visible)).toEqual(slots);
  });

  it("drops slots before today and after the last day", () => {
    const slots = [
      timed("2027-06-30T22:00", "2027-06-30T23:00"),
      // Overlaps London's first midnight as an instant, but is yesterday's date.
      allDay("2027-06-30", "2027-07-01"),
      timed("2027-10-01T23:00", "2027-10-02T00:00"),
      allDay("2027-10-02", "2027-10-03"),
    ];

    expect(visibleSlots(slots, visible)).toEqual([]);
  });

  it("cuts slots that cross either end", () => {
    expect(
      visibleSlots(
        [timed("2027-06-30T20:00", "2027-07-01T02:00"), timed("2027-10-01T20:00", "2027-10-02T05:00"), allDay("2027-06-20", "2027-07-03"), allDay("2027-09-30", "2027-10-20"), allDay("2027-01-01", "2028-01-01")],
        visible,
      ),
    ).toEqual([
      timed("2027-06-30T23:00", "2027-07-01T02:00"),
      timed("2027-10-01T20:00", "2027-10-01T23:00"),
      allDay("2027-07-01", "2027-07-03"),
      allDay("2027-09-30", "2027-10-02"),
      allDay("2027-07-01", "2027-10-02"),
    ]);
  });
});
