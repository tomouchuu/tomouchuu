import ICAL from "ical.js";
import { isValidTimezone, LONDON, zonedTimeToUtc } from "#lib/calendar/dates.ts";

/** A zone known by its IANA name, for a reply that doesn't define it. */
class NamedZone extends ICAL.Timezone {
  override utcOffset({ year, month, day, hour, minute, second }: ICAL.Time): number {
    const instant = zonedTimeToUtc(year, month, day, hour, minute, second, 0, this.tzid);
    return (Date.UTC(year, month - 1, day, hour, minute, second) - instant.getTime()) / 1000;
  }
}

const register = (tzid: string) => {
  if (!ICAL.TimezoneService.has(tzid)) ICAL.TimezoneService.register(new NamedZone({ tzid }), tzid);
};

/**
 * Gives every time in the event a zone, which ical.js would otherwise read as UTC: the one it
 * names, even if the calendar doesn't define it, or London if it names none or an unknown one.
 * Must run before anything reads the event's times.
 */
export const fillInZones = (vevent: ICAL.Component): void => {
  for (const property of vevent.getAllProperties()) {
    if (property.type !== "date-time" && property.type !== "period") continue;
    const tzid = property.getFirstParameter("tzid");
    if (tzid && vevent.getTimeZoneByID(tzid)) continue;
    const known = tzid && isValidTimezone(tzid) ? tzid : LONDON;
    register(known);
    property.setParameter("tzid", known);
  }

  // A repeat rule's end has no zone of its own: without a Z it is in the event's.
  const start = vevent.getFirstPropertyValue("dtstart");
  if (!(start instanceof ICAL.Time) || start.isDate) return;
  for (const rule of vevent.getAllProperties("rrule")) {
    const { until } = rule.getFirstValue() as ICAL.Recur;
    if (until && !until.isDate && until.zone === ICAL.Timezone.localTimezone) until.zone = start.zone;
  }
};
