import * as Data from "effect/Data";
import * as Effect from "effect/Effect";
import {
  FASTMAIL_APP_PASSWORD,
  FASTMAIL_CALENDAR_URL,
  FASTMAIL_USERNAME,
} from "$app/env/private";
import type { CalDavConfig } from "./caldav";

/** The Fastmail secrets (or `CALENDAR_SOURCE`) are missing or blank. Lists names only, never values. */
export class CalendarNotConfiguredError extends Data.TaggedError("CalendarNotConfiguredError")<{
  readonly missing: readonly string[];
}> {}

/**
 * Reads the CalDAV credentials from the Worker's secrets (see `src/env.ts`):
 * `FASTMAIL_USERNAME`, `FASTMAIL_APP_PASSWORD` and the optional
 * `FASTMAIL_CALENDAR_URL` (`auto`, the default, uses the first calendar).
 */
export const readCalendarConfig = Effect.suspend(
  (): Effect.Effect<CalDavConfig, CalendarNotConfiguredError> => {
    const username = FASTMAIL_USERNAME?.trim();
    const password = FASTMAIL_APP_PASSWORD?.trim();
    if (!username || !password) {
      const missing = [
        ...(username ? [] : ["FASTMAIL_USERNAME"]),
        ...(password ? [] : ["FASTMAIL_APP_PASSWORD"]),
      ];
      return Effect.fail(new CalendarNotConfiguredError({ missing }));
    }
    return Effect.succeed({
      username,
      password,
      calendarUrl: FASTMAIL_CALENDAR_URL?.trim() || "auto",
    });
  },
);
