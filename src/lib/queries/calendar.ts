import { getApp } from "#lib/queries/index.ts";

import type { TimeSlot } from "#lib/calendar/dates.ts";

export type { TimeSlot };

/** Thrown when `/api/calendar` fails; `message` is the server's (English) reason. */
export class CalendarLoadError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "CalendarLoadError";
  }
}

/**
 * Eden turns date-like strings in a response into `Date` objects (ISO times
 * and `YYYY-MM-DD` both), although the API sends strings. Turn them back so
 * all-day `startDate`/`endDate` compare as calendar dates.
 */
const isoOf = (value: unknown): string => (value instanceof Date ? value.toISOString() : String(value));
const dateOnlyOf = (value: unknown): string | undefined =>
  value instanceof Date ? value.toISOString().slice(0, 10) : (value as string | undefined);

const normaliseSlot = (slot: TimeSlot): TimeSlot => ({
  start: isoOf(slot.start),
  end: isoOf(slot.end),
  ...(slot.allDay !== undefined ? { allDay: slot.allDay } : {}),
  ...(slot.startDate !== undefined ? { startDate: dateOnlyOf(slot.startDate) } : {}),
  ...(slot.endDate !== undefined ? { endDate: dateOnlyOf(slot.endDate) } : {}),
});

const errorMessageOf = (value: unknown): string | undefined =>
  typeof value === "object" && value !== null && "error" in value && typeof value.error === "string"
    ? value.error
    : undefined;

/** The busy slots, and the date in London (`YYYY-MM-DD`) that the visible dates count from. */
export type CalendarSlots = { slots: TimeSlot[]; today: string };

/** Loads the busy slots overlapping `[start, end)` (ISO strings). Throws `CalendarLoadError`. */
export async function fetchCalendarSlots(
  range: { start: string; end: string },
  baseUrl?: string,
  fetcher?: typeof globalThis.fetch,
): Promise<CalendarSlots> {
  const app = getApp(baseUrl, fetcher);
  const resp = await app.api.calendar.get({ query: range });

  // Eden resolves with `{ data: null, error }` on HTTP errors instead of throwing.
  if (resp.error) {
    throw new CalendarLoadError(
      resp.error.status,
      errorMessageOf(resp.error.value) ?? "Failed to fetch calendar data",
    );
  }

  if (!resp.data) {
    throw new CalendarLoadError(500, "Failed to fetch calendar data");
  }

  return { slots: resp.data.slots.map(normaliseSlot), today: String(dateOnlyOf(resp.data.today)) };
}
