import * as Effect from "effect/Effect";
import { fetchCalendarEvents, type TimeSlot } from "./caldav";
import { CalendarNotConfiguredError, readCalendarConfig } from "./config";
import type { CalDavError } from "./dav-request";
import { sampleSlots } from "./sample-slots";
import { calendarSourceFor } from "./source";

/** How long an isolate reuses the busy slots it fetched from Fastmail for a range. */
export const CALENDAR_CACHE_TTL_SECONDS = 60;
/** Ranges kept per isolate; the page asks for one per visible month. */
const CACHE_CAPACITY = 64;

export type CalendarError = CalDavError | CalendarNotConfiguredError;

// Finished answers only. A Worker request can't wait for another request's fetch, so requests that
// arrive together each do their own lookup instead of sharing one.
const cache = new Map<string, { slots: TimeSlot[]; expires: number }>();

const liveSlots = (start: Date, end: Date): Effect.Effect<TimeSlot[], CalendarError> =>
  Effect.gen(function* () {
    const key = `${start.toISOString()}|${end.toISOString()}`;
    const cached = cache.get(key);
    if (cached && Date.now() < cached.expires) return cached.slots;

    const config = yield* readCalendarConfig;
    // A failure ends here, so it is not kept: the next request tries again.
    const slots = yield* fetchCalendarEvents(config, start, end);

    cache.delete(key); // so that a renewed range counts as the newest
    cache.set(key, { slots, expires: Date.now() + CALENDAR_CACHE_TTL_SECONDS * 1000 });
    for (const oldest of cache.keys()) {
      if (cache.size <= CACHE_CAPACITY) break;
      cache.delete(oldest);
    }
    return slots;
  });

/**
 * Busy slots overlapping `[start, end)`, shared per isolate for
 * `CALENDAR_CACHE_TTL_SECONDS`. Fails with a typed `CalendarError`. The address the
 * request came in on decides whether they are real (`source.ts`).
 */
export const getBusySlots = (
  start: Date,
  end: Date,
  hostname: string,
): Effect.Effect<TimeSlot[], CalendarError> =>
  Effect.suspend((): Effect.Effect<TimeSlot[], CalendarError> => {
    switch (calendarSourceFor(hostname)) {
      case "live":
        return liveSlots(start, end);
      case "unavailable":
        return Effect.fail(new CalendarNotConfiguredError({ missing: ["CALENDAR_SOURCE"] }));
      default:
        return Effect.succeed(sampleSlots(start, end));
    }
  });

/** Clears the in-memory cache. Exported for tests. */
export const clearCalendarCache = () => {
  cache.clear();
};
