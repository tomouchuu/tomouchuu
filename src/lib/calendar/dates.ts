/**
 * Date helpers for the busy/free calendar page, ported from busy-calendar.
 * Month/day values are local calendar dates (`new Date(y, m, d)`); busy
 * slots are instants, compared against the day's bounds in the chosen zone.
 */

export interface TimeSlot {
  start: string; // ISO string
  end: string; // ISO string
  allDay?: boolean;
  startDate?: string; // YYYY-MM-DD, inclusive for all-day events
  endDate?: string; // YYYY-MM-DD, exclusive for all-day events
}

export interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
}

export const MONTH_PARAM = "month";
export const TIMEZONE_PARAM = "timezone";
export const TIMEZONE_ALIAS_PARAM = "tz";

export const LONDON = "Europe/London";
export const TOKYO = "Asia/Tokyo";

export function formatMonthQuery(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export function parseMonthQuery(value: string | null): Date | null {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(value ?? "");
  if (!match) return null;

  return new Date(Number(match[1]), Number(match[2]) - 1, 1);
}

export function isValidTimezone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat(undefined, { timeZone });
    return true;
  } catch {
    return false;
  }
}

/** The `?timezone=` (or legacy `?tz=`) value when it names a real zone. */
export function parseTimezoneQuery(searchParams: Pick<URLSearchParams, "get">): string | null {
  const timeZone = searchParams.get(TIMEZONE_PARAM) ?? searchParams.get(TIMEZONE_ALIAS_PARAM);
  if (!timeZone || !isValidTimezone(timeZone)) return null;
  return timeZone;
}

export function formatTimeZoneLabel(timeZone: string): string {
  return timeZone.replace(/_/g, " ");
}

export function getDateKey(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const timeZoneFormatters = new Map<string, Intl.DateTimeFormat>();

function getTimeZoneParts(date: Date, timeZone: string) {
  let formatter = timeZoneFormatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    });
    timeZoneFormatters.set(timeZone, formatter);
  }

  const parts = Object.fromEntries(
    formatter.formatToParts(date).map((part) => [part.type, part.value]),
  );

  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour),
    minute: Number(parts.minute),
    second: Number(parts.second),
  };
}

function getTimeZoneOffsetMs(date: Date, timeZone: string): number {
  const parts = getTimeZoneParts(date, timeZone);
  const wallTimeAsUtc = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
  );
  return wallTimeAsUtc - date.getTime();
}

/**
 * The instant a wall-clock time happens in `timeZone` (DST-aware). A time the clocks skip moves on
 * by the skipped hour, so a midnight that doesn't exist gives the first moment of that day.
 */
export function zonedTimeToUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second: number,
  millisecond: number,
  timeZone: string,
): Date {
  const utcGuess = new Date(Date.UTC(year, month - 1, day, hour, minute, second, millisecond));
  const offset = getTimeZoneOffsetMs(utcGuess, timeZone);
  const utcDate = new Date(utcGuess.getTime() - offset);
  const correctedOffset = getTimeZoneOffsetMs(utcDate, timeZone);
  if (correctedOffset === offset) return utcDate;

  const corrected = new Date(utcGuess.getTime() - correctedOffset);
  if (getTimeZoneOffsetMs(corrected, timeZone) === correctedOffset) return corrected;

  // Neither offset gives the time asked for: the clocks skip it. The later one is the old offset's.
  return utcDate > corrected ? utcDate : corrected;
}

/** Midnight to midnight of a calendar day, as instants in `timeZone`. */
export function getDayRange(date: Date, timeZone: string): { start: Date; end: Date } {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();

  return {
    start: zonedTimeToUtc(year, month, day, 0, 0, 0, 0, timeZone),
    end: zonedTimeToUtc(year, month, day + 1, 0, 0, 0, 0, timeZone),
  };
}

/** The calendar shows today to this many months ahead. */
const MONTHS_AHEAD = 3;

/** Today's date in London (`YYYY-MM-DD`), wherever the server or the viewer is. */
export function getLondonToday(now = new Date()): string {
  const { year, month, day } = getTimeZoneParts(now, LONDON);
  return new Date(Date.UTC(year, month - 1, day)).toISOString().slice(0, 10);
}

/** The dates the calendar shows, whole days in London. */
export interface VisibleDates {
  /** `YYYY-MM-DD`: today. */
  first: string;
  /** `YYYY-MM-DD`: the day after the last one shown. */
  until: string;
  /** Midnight in London at the start of `first`. */
  start: Date;
  /** Midnight in London at the start of `until`. */
  end: Date;
}

/** Today to the same day three months on (or that month's last day, if it is shorter), both included. */
export function getVisibleDates(today: string): VisibleDates {
  const [year, month, day] = today.split("-").map(Number);
  const lastOfMonth = new Date(Date.UTC(year, month + MONTHS_AHEAD, 0)).getUTCDate();
  const lastDay = Math.min(day, lastOfMonth);
  return {
    first: today,
    until: new Date(Date.UTC(year, month - 1 + MONTHS_AHEAD, lastDay + 1)).toISOString().slice(0, 10),
    start: zonedTimeToUtc(year, month, day, 0, 0, 0, 0, LONDON),
    end: zonedTimeToUtc(year, month + MONTHS_AHEAD, lastDay + 1, 0, 0, 0, 0, LONDON),
  };
}

/**
 * Whether a calendar day is one the calendar shows. In zones behind London the
 * last day ends after `end`, so its busy times would be incomplete: it is left out.
 */
export function isVisibleDay(date: Date, visible: VisibleDates, timeZone: string): boolean {
  const key = getDateKey(date);
  return key >= visible.first && key < visible.until && getDayRange(date, timeZone).end <= visible.end;
}

/** The first and last months with a day that `isVisibleDay` in `timeZone`. */
export function getVisibleMonths(visible: VisibleDates, timeZone: string): { first: Date; last: Date } {
  const [firstYear, firstMonth] = visible.first.split("-").map(Number);
  const [year, month, day] = visible.until.split("-").map(Number);
  let last = new Date(year, month - 1, day - 1);
  if (!isVisibleDay(last, visible, timeZone)) last = new Date(year, month - 1, day - 2);
  return {
    first: new Date(firstYear, firstMonth - 1, 1),
    last: new Date(last.getFullYear(), last.getMonth(), 1),
  };
}

function allDayOverlapsDay(slot: TimeSlot, date: Date): boolean {
  if (!slot.startDate || !slot.endDate) return false;
  const dateKey = getDateKey(date);
  return slot.startDate <= dateKey && slot.endDate > dateKey;
}

/** The range the page asks the API for: the whole month plus a week either side. */
export function getMonthRange(date: Date): { start: string; end: string } {
  const year = date.getFullYear();
  const month = date.getMonth();
  const start = new Date(Date.UTC(year, month, 1));
  const end = new Date(Date.UTC(year, month + 1, 0, 23, 59, 59, 999));
  const bufferStart = new Date(start);
  bufferStart.setUTCDate(bufferStart.getUTCDate() - 7);
  const bufferEnd = new Date(end);
  bufferEnd.setUTCDate(bufferEnd.getUTCDate() + 7);
  return {
    start: bufferStart.toISOString(),
    end: bufferEnd.toISOString(),
  };
}

/** Whole weeks (Sunday first) covering the month, padded with the neighbouring months' days. */
export function getDaysInMonth(date: Date): CalendarDay[] {
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startDayOfWeek = firstDay.getDay();
  const daysInMonth = lastDay.getDate();

  const days: CalendarDay[] = [];

  const prevMonth = new Date(year, month, 0);
  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    days.push({
      date: new Date(year, month - 1, prevMonth.getDate() - i),
      isCurrentMonth: false,
    });
  }

  for (let i = 1; i <= daysInMonth; i++) {
    days.push({
      date: new Date(year, month, i),
      isCurrentMonth: true,
    });
  }

  const remaining = (7 - (days.length % 7)) % 7;
  for (let i = 1; i <= remaining; i++) {
    days.push({
      date: new Date(year, month + 1, i),
      isCurrentMonth: false,
    });
  }

  return days;
}

/**
 * Busy slots on a calendar day in `timeZone`: all-day slots first, timed
 * slots clipped to the day and sorted by start.
 */
export function getSlotsForDay(slots: TimeSlot[], date: Date, timeZone: string): TimeSlot[] {
  const { start: dayStart, end: dayEnd } = getDayRange(date, timeZone);

  return slots
    .filter((slot) => {
      if (slot.allDay) return allDayOverlapsDay(slot, date);

      const start = new Date(slot.start);
      const end = new Date(slot.end);
      return start < dayEnd && end > dayStart;
    })
    .map((slot) => {
      if (slot.allDay) return slot;

      const start = new Date(slot.start);
      const end = new Date(slot.end);
      return {
        start: start < dayStart ? dayStart.toISOString() : slot.start,
        end: end > dayEnd ? dayEnd.toISOString() : slot.end,
      };
    })
    .sort((a, b) => {
      if (a.allDay && !b.allDay) return -1;
      if (!a.allDay && b.allDay) return 1;
      return new Date(a.start).getTime() - new Date(b.start).getTime();
    });
}

export function hasSlotsOnDay(slots: TimeSlot[], date: Date, timeZone: string): boolean {
  return getSlotsForDay(slots, date, timeZone).length > 0;
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getDate() === b.getDate() &&
    a.getMonth() === b.getMonth() &&
    a.getFullYear() === b.getFullYear()
  );
}
