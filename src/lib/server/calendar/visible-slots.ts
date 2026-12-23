import type { VisibleDates } from "#lib/calendar/dates.ts";
import type { TimeSlot } from "./caldav";

/**
 * Only the visible part of each slot: one that began earlier starts at the
 * first visible midnight, and one that runs on stops at the last. All-day
 * slots are dates, not instants, so they are cut by date.
 */
export const visibleSlots = (slots: readonly TimeSlot[], visible: VisibleDates): TimeSlot[] =>
  slots.flatMap((slot): TimeSlot[] => {
    if (slot.startDate && slot.endDate) {
      const startDate = slot.startDate > visible.first ? slot.startDate : visible.first;
      const endDate = slot.endDate < visible.until ? slot.endDate : visible.until;
      if (startDate >= endDate) return [];
      return [{ start: `${startDate}T00:00:00.000Z`, end: `${endDate}T00:00:00.000Z`, allDay: slot.allDay, startDate, endDate }];
    }

    const start = Math.max(Date.parse(slot.start), visible.start.getTime());
    const end = Math.min(Date.parse(slot.end), visible.end.getTime());
    if (start >= visible.end.getTime() || end <= visible.start.getTime()) return [];
    return [{ start: new Date(start).toISOString(), end: new Date(end).toISOString(), allDay: slot.allDay }];
  });
