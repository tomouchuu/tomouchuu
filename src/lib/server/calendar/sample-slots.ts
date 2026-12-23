import type { TimeSlot } from "./caldav";

const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;

/** Made-up busy hours (UTC) by weekday, Sunday first: some overlap, and Friday's last one passes midnight. */
const WEEK: readonly (readonly [from: number, to: number])[][] = [
  [],
  [[9, 10], [14, 15.5]],
  [[11, 12]],
  [[10, 11], [10.5, 12]],
  [[18, 20]],
  [[13, 14], [22, 25]],
  [],
];

const isoDate = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/**
 * Made-up busy slots overlapping `[start, end)`, in the shape `parseSlots`
 * returns. The same week repeats forever, with an all-day weekend every other
 * week, so every month has something to show and a date never changes.
 */
export const sampleSlots = (start: Date, end: Date): TimeSlot[] => {
  const slots: TimeSlot[] = [];
  const add = (startMs: number, endMs: number, allDay: boolean) => {
    if (startMs >= end.getTime() || endMs <= start.getTime()) return;
    slots.push({
      start: new Date(startMs).toISOString(),
      end: new Date(endMs).toISOString(),
      allDay,
      ...(allDay ? { startDate: isoDate(startMs), endDate: isoDate(endMs) } : {}),
    });
  };

  // From two days early, for what is still running when the range starts.
  for (let day = Math.floor(start.getTime() / DAY_MS) - 2; day * DAY_MS < end.getTime(); day++) {
    const midnight = day * DAY_MS;
    const weekday = new Date(midnight).getUTCDay();
    if (weekday === 6 && Math.floor(day / 7) % 2 === 0) add(midnight, midnight + 2 * DAY_MS, true);
    for (const [from, to] of WEEK[weekday]) add(midnight + from * HOUR_MS, midnight + to * HOUR_MS, false);
  }
  return slots;
};
