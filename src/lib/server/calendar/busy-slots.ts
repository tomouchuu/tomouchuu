import * as Effect from "effect/Effect";
import { getVisibleDates, type VisibleDates } from "#lib/calendar/dates.ts";
import { fetchCalendarEvents, type CalendarEvents, type TimeSlot } from "./caldav";
import { CalendarNotConfiguredError, readCalendarConfig } from "./config";
import { clearDavRequestCount, type CalDavError } from "./dav-request";
import { sampleSlots } from "./sample-slots";
import { calendarSourceFor } from "./source";
import { visibleSlots } from "./visible-slots";

/** How long an isolate reuses the busy slots it fetched from Fastmail. */
export const CALENDAR_CACHE_TTL_SECONDS = 60;

export type CalendarError = CalDavError | CalendarNotConfiguredError;

// Finished answers only. A Worker request can't wait for another request's fetch, so requests that
// arrive together each do their own lookup instead of sharing one.
let cached: { today: string; events: CalendarEvents; expires: number } | undefined;

/** Every visible event: one lookup answers any range asked for, so all months share it. */
const liveEvents = (visible: VisibleDates): Effect.Effect<CalendarEvents, CalendarError> =>
  Effect.gen(function* () {
    const today = visible.first;
    if (cached?.today === today && Date.now() < cached.expires) return cached.events;

    const config = yield* readCalendarConfig;
    // A failure ends here, so it is not kept: the next request tries again.
    const events = yield* fetchCalendarEvents(config, visible.start, visible.end);
    cached = { today, events, expires: Date.now() + CALENDAR_CACHE_TTL_SECONDS * 1000 };
    return events;
  });

/**
 * Busy slots overlapping `[start, end)`, shared per isolate for
 * `CALENDAR_CACHE_TTL_SECONDS`. Fails with a typed `CalendarError`. The address the
 * request came in on decides whether they are real (`source.ts`). Nothing
 * outside the dates visible on `today` (London, `YYYY-MM-DD`) is returned.
 */
export const getBusySlots = (
  start: Date,
  end: Date,
  hostname: string,
  today: string,
): Effect.Effect<TimeSlot[], CalendarError> =>
  Effect.suspend((): Effect.Effect<TimeSlot[], CalendarError> => {
    const source = calendarSourceFor(hostname);
    if (source === "unavailable") {
      return Effect.fail(new CalendarNotConfiguredError({ missing: ["CALENDAR_SOURCE"] }));
    }

    const visible = getVisibleDates(today);
    const from = start > visible.start ? start : visible.start;
    const to = end < visible.end ? end : visible.end;
    if (from >= to) return Effect.succeed([]);

    if (source === "sample") return Effect.succeed(visibleSlots(sampleSlots(from, to), visible));

    const inRange = (slot: TimeSlot) => Date.parse(slot.start) < to.getTime() && Date.parse(slot.end) > from.getTime();
    return liveEvents(visible).pipe(
      Effect.flatMap(({ slots, unreadable }) => {
        const found = slots.filter(inRange);
        // The unreadable event may be in this range, so don't call the whole of it free.
        if (unreadable && found.length === 0) return Effect.fail(unreadable);
        return Effect.succeed(visibleSlots(found, visible));
      }),
    );
  });

/** Clears the in-memory cache and the count of calendar requests. Exported for tests. */
export const clearCalendarCache = () => {
  cached = undefined;
  clearDavRequestCount();
};
