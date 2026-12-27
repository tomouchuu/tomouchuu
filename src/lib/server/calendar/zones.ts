import ICAL from "ical.js";
import { isValidTimezone, LONDON, zonedTimeToUtc } from "#lib/calendar/dates.ts";

/** London's clock changes since 1996, in the form Fastmail defines zones, so both are read alike. */
const LONDON_RULES = `BEGIN:VTIMEZONE
TZID:${LONDON}
BEGIN:DAYLIGHT
DTSTART:19960331T010000
TZOFFSETFROM:+0000
TZOFFSETTO:+0100
RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU
END:DAYLIGHT
BEGIN:STANDARD
DTSTART:19961027T020000
TZOFFSETFROM:+0100
TZOFFSETTO:+0000
RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU
END:STANDARD
END:VTIMEZONE`;

/** Another zone, known by its IANA name. */
class NamedZone extends ICAL.Timezone {
  override utcOffset({ year, month, day, hour, minute, second }: ICAL.Time): number {
    const instant = zonedTimeToUtc(year, month, day, hour, minute, second, 0, this.tzid);
    return (Date.UTC(year, month - 1, day, hour, minute, second) - instant.getTime()) / 1000;
  }
}

/** Makes ical.js use this zone for events whose calendar doesn't define it. */
const register = (tzid: string) => {
  if (ICAL.TimezoneService.has(tzid)) return;
  const zone = tzid === LONDON ? new ICAL.Timezone({ component: LONDON_RULES, tzid }) : new NamedZone({ tzid });
  ICAL.TimezoneService.register(zone, tzid);
};

/**
 * Gives every time in the event a zone, which ical.js would otherwise read as UTC. A zone that is
 * named but not defined is looked up, or is London if nobody knows it. A time that names none is in
 * the zone the event starts in, or in London. Must run before anything reads the event's times.
 */
export const fillInZones = (vevent: ICAL.Component): void => {
  const fillIn = (property: ICAL.Property, fallback: string) => {
    const tzid = property.getFirstParameter("tzid");
    if (tzid && vevent.getTimeZoneByID(tzid)) return;
    const known = tzid ? (isValidTimezone(tzid) ? tzid : LONDON) : fallback;
    if (!vevent.getTimeZoneByID(known)) register(known);
    property.setParameter("tzid", known);
  };
  const isTime = ({ type }: ICAL.Property) => type === "date-time" || type === "period";

  const dtstart = vevent.getFirstProperty("dtstart");
  if (dtstart && isTime(dtstart)) fillIn(dtstart, LONDON);
  const startsInUtc = String(dtstart?.jCal[3]).endsWith("Z");
  const startZone = dtstart?.getFirstParameter("tzid") || LONDON;
  for (const property of vevent.getAllProperties()) {
    if (property === dtstart || !isTime(property)) continue;
    // ical.js reads a time without a zone as UTC, which is right here.
    if (startsInUtc && !property.getFirstParameter("tzid")) continue;
    fillIn(property, startZone);
  }

  // A repeat rule's end has no zone of its own: without a Z it is in the event's. Not for a
  // changed repeat: it has no rule, and reading an unreadable one here would lose the whole series.
  if (vevent.hasProperty("recurrence-id") || !dtstart || !isTime(dtstart)) return;
  const { zone } = dtstart.getFirstValue() as ICAL.Time;
  for (const property of vevent.getAllProperties("rrule")) {
    const rule = property.getFirstValue() as ICAL.Recur;
    const { until } = rule;
    if (until?.isDate) {
      // Only a date: the whole of that day counts, not just its midnight.
      const { year, month, day } = until;
      rule.until = new ICAL.Time({ year, month, day, hour: 23, minute: 59, second: 59, isDate: false }, zone);
    } else if (until && until.zone === ICAL.Timezone.localTimezone) until.zone = zone;
  }
};
