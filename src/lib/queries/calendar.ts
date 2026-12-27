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

  return { slots: resp.data.slots, today: resp.data.today };
}
