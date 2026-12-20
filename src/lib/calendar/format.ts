/**
 * Locale-aware labels for the busy/free calendar. `locale` is the active
 * Paraglide locale (`en` / `ja`); calendar days are local dates, so only
 * times take the viewer's chosen time zone.
 */

/** A slot boundary as a time of day in `timeZone`, e.g. `9:00 AM` / `9:00`. */
export function formatTime(iso: string, locale: string, timeZone: string): string {
  return new Date(iso).toLocaleTimeString(locale, {
    hour: "numeric",
    minute: "2-digit",
    timeZone,
  });
}

/** e.g. `Thursday, November 12, 2026` / `2026年11月12日木曜日`. */
export function formatLongDate(date: Date, locale: string): string {
  return date.toLocaleDateString(locale, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/** e.g. `Thu, Nov 12` / `11月12日(木)`. */
export function formatShortDate(date: Date, locale: string): string {
  return date.toLocaleDateString(locale, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

/** e.g. `November 2026` / `2026年11月`. */
export function formatMonthYear(date: Date, locale: string): string {
  return date.toLocaleDateString(locale, {
    year: "numeric",
    month: "long",
  });
}

/** Sunday-first weekday names: `short` for the column headings, `long` for screen readers. */
export function getWeekdayNames(locale: string): { short: string; long: string }[] {
  // 4 January 2026 is a Sunday.
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(2026, 0, 4 + index);
    return {
      short: date.toLocaleDateString(locale, { weekday: "short" }),
      long: date.toLocaleDateString(locale, { weekday: "long" }),
    };
  });
}
