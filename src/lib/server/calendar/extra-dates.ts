import ICAL from "ical.js";

/** When something of this length ends. Hours are real ones, also when the clocks change on the way. */
export const endAfter = (start: ICAL.Time, length: ICAL.Duration): ICAL.Time => {
  const { weeks, days, hours, minutes, seconds, isNegative } = length;
  const end = start.clone();
  end.addDuration(new ICAL.Duration({ weeks, days, isNegative }));
  // Only days follow the clock, so the rest is added in UTC, which never changes.
  const inUtc = end.convertToZone(ICAL.Timezone.utcTimezone);
  inUtc.addDuration(new ICAL.Duration({ hours, minutes, seconds, isNegative }));
  return inUtc;
};

/**
 * Takes the periods, dates with their own length, out of an event's listed dates (RDATE) and
 * returns them: ical.js can't sort them among other dates and throws. Also gives listed dates the
 * event's time, and makes ical.js count the event's own start, which it leaves out without a rule. Needs `fillInZones` first.
 */
export const takePeriods = (vevent: ICAL.Component): { start: ICAL.Time; end: ICAL.Time }[] => {
  const listed = vevent.getAllProperties("rdate").filter(({ type }) => type === "period");
  const periods = listed.flatMap((property) => property.getValues() as ICAL.Period[]);
  for (const property of listed) vevent.removeProperty(property);

  // A date without a time, on an event that has one, is that day at the event's usual time.
  const start = vevent.getFirstPropertyValue("dtstart") as ICAL.Time;
  for (const property of start.isDate ? [] : vevent.getAllProperties("rdate")) {
    if (property.type !== "date") continue;
    vevent.removeProperty(property);
    for (const { year, month, day } of property.getValues() as ICAL.Time[]) {
      const { hour, minute, second, zone } = start;
      vevent.addPropertyWithValue("rdate", new ICAL.Time({ year, month, day, hour, minute, second, isDate: false }, zone));
    }
  }

  if (vevent.hasProperty("rdate") && !vevent.hasProperty("rrule")) {
    vevent.addPropertyWithValue("rrule", new ICAL.Recur({ freq: "DAILY", count: 1 }));
  }

  return periods.map(({ start, end, duration }) => ({ start, end: end ?? endAfter(start, duration) }));
};
