import { Elysia, t } from "elysia";
import * as Effect from "effect/Effect";
import { getLondonToday, getVisibleDates } from "#lib/calendar/dates.ts";
import {
  CALENDAR_CACHE_TTL_SECONDS,
  describeError,
  errorName,
  getBusySlots,
  rateLimit,
  toHttpError,
  type CalendarError,
  type TimeSlot,
} from "#lib/server/calendar/index.ts";

export type { TimeSlot };

/** The page asks for one month plus a week either side; anything much longer is refused. */
export const MAX_RANGE_DAYS = 100;
const DAY_MS = 86_400_000;
const CALENDAR_PATH = /\/calendar\/?$/;
/** Seconds until the visible dates move on: midnight in London, at the end of `today`. */
const secondsLeft = (today: string) => {
  const tomorrow = new Date(Date.parse(today) + DAY_MS).toISOString().slice(0, 10);
  return Math.max(0, Math.floor((getVisibleDates(tomorrow).start.getTime() - Date.now()) / 1000));
};

export type CalendarErrorBody = { error: string };

type Failure = { status: 500 | 502 | 503 | 504; message: string };

/** Maps every typed calendar failure to the status and message the client sees. */
const toFailure = (error: CalendarError): Failure =>
  error._tag === "CalendarNotConfiguredError"
    ? { status: 503, message: "Calendar service is not configured" }
    : (toHttpError(error) as Failure);

/** Log-safe summary: tags, URLs (account hidden) and variable names only, never credentials or event details. */
const describe = (error: CalendarError) =>
  error._tag === "CalendarNotConfiguredError"
    ? { _tag: error._tag, missing: error.missing }
    : describeError(error);

/** Busy slots for `[start, end)`, or the failure to answer with. Never rejects. */
const loadSlots = (start: Date, end: Date, hostname: string, today: string) =>
  Effect.runPromise(
    getBusySlots(start, end, hostname, today).pipe(
      Effect.map((slots) => ({ ok: true as const, slots })),
      Effect.catch((error) =>
        Effect.sync(() => {
          console.error("[calendar] fetch failed", describe(error));
          return { ok: false as const, ...toFailure(error) };
        }),
      ),
    ),
  ).catch((defect: unknown) => {
    // Unexpected defects (e.g. a parser crash) still end up as a 500.
    console.error("[calendar] unexpected failure", { error: errorName(defect) });
    return { ok: false as const, status: 500 as const, message: "Failed to fetch calendar data" };
  });

/**
 * `GET /api/calendar?start&end`: Thomas's Fastmail calendar as busy/free
 * only. Each slot carries its times and the all-day flag, nothing else.
 * It covers today (the date in London, returned as `today`) to three months
 * ahead, whatever range is asked for.
 * Previews answer with made-up times (`source.ts`).
 */
export const calendar = new Elysia({
  aot: false,
  normalize: "typebox",
  prefix: "/calendar",
})
  // Missing or malformed `start` / `end` is a client error: 400, not Elysia's default 422.
  // With `aot: false`, Elysia only runs this hook for validation errors when it is
  // scoped, which also hands it the parent app's errors: the path check keeps it to this route.
  .onError({ as: "scoped" }, ({ code, path, status }) => {
    if (code === "VALIDATION" && CALENDAR_PATH.test(path)) {
      return status(400, { error: "Missing or invalid start or end date" } satisfies CalendarErrorBody);
    }
  })
  .get(
    "/",
    async ({ query, request, set, status }) => {
      // Cloudflare sets this header itself; locally every request shares one bucket.
      const limit = rateLimit(request.headers.get("cf-connecting-ip") ?? "unknown");
      if (!limit.allowed) {
        set.headers["x-ratelimit-remaining"] = "0";
        set.headers["retry-after"] = String(limit.retryAfter ?? 60);
        return status(429, { error: "Too many requests" } satisfies CalendarErrorBody);
      }

      const start = new Date(query.start);
      const end = new Date(query.end);
      if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
        return status(400, { error: "Invalid date format" } satisfies CalendarErrorBody);
      }
      if (end <= start || end.getTime() - start.getTime() > MAX_RANGE_DAYS * DAY_MS) {
        return status(400, {
          error: `The range must end after it starts and span at most ${MAX_RANGE_DAYS} days`,
        } satisfies CalendarErrorBody);
      }

      const today = getLondonToday();
      const result = await loadSlots(start, end, new URL(request.url).hostname, today);
      if (!result.ok) {
        return status(result.status, { error: result.message } satisfies CalendarErrorBody);
      }

      const maxAge = Math.min(CALENDAR_CACHE_TTL_SECONDS, secondsLeft(today));
      set.headers["cache-control"] = `public, max-age=${maxAge}`;
      return { slots: result.slots, today };
    },
    {
      query: t.Object({
        start: t.String({ format: "date-time", maxLength: 40 }),
        end: t.String({ format: "date-time", maxLength: 40 }),
      }),
    },
  );
