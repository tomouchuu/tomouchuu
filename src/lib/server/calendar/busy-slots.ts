import * as Cache from "effect/Cache";
import * as Effect from "effect/Effect";
import * as Exit from "effect/Exit";
import { fetchCalendarEvents, type TimeSlot } from "./caldav";
import { readCalendarConfig, type CalendarNotConfiguredError } from "./config";
import type { CalDavError } from "./dav-request";

/** Busy slots for one range are fetched from Fastmail at most once per this window per isolate. */
export const CALENDAR_CACHE_TTL_SECONDS = 60;
/** Ranges kept per isolate; the page asks for one per visible month. */
const CACHE_CAPACITY = 64;

export type CalendarError = CalDavError | CalendarNotConfiguredError;

const lookup = (key: string): Effect.Effect<TimeSlot[], CalendarError> =>
  Effect.gen(function* () {
    const [start, end] = key.split("|");
    const config = yield* readCalendarConfig;
    return yield* fetchCalendarEvents(config, new Date(start), new Date(end));
  });

// Created on first use rather than at import, so nothing runs in the Worker's global scope.
let cache: Cache.Cache<string, TimeSlot[], CalendarError> | undefined;

const getCache = () =>
  (cache ??= Effect.runSync(
    Cache.makeWith(lookup, {
      capacity: CACHE_CAPACITY,
      // Only successes are kept: a timeout or bad credentials is retried on the next request.
      timeToLive: (exit) => (Exit.isSuccess(exit) ? `${CALENDAR_CACHE_TTL_SECONDS} seconds` : 0),
    }),
  ));

/**
 * Busy slots overlapping `[start, end)`, shared per isolate for
 * `CALENDAR_CACHE_TTL_SECONDS` (concurrent requests for the same range share
 * one Fastmail lookup). Fails with a typed `CalendarError`.
 */
export const getBusySlots = (start: Date, end: Date): Effect.Effect<TimeSlot[], CalendarError> =>
  Effect.suspend(() => Cache.get(getCache(), `${start.toISOString()}|${end.toISOString()}`));

/** Clears the in-memory cache. Exported for tests. */
export const clearCalendarCache = () => {
  cache = undefined;
};
