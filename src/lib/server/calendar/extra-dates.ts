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
 * returns them: ical.js can't sort them among other dates and throws. Also makes it count the
 * event's own start, which it leaves out when there is no rule. Needs `fillInZones` first.
 */
export const takePeriods = (vevent: ICAL.Component): { start: ICAL.Time; end: ICAL.Time }[] => {
  const listed = vevent.getAllProperties("rdate").filter(({ type }) => type === "period");
  const periods = listed.flatMap((property) => property.getValues() as ICAL.Period[]);
  for (const property of listed) vevent.removeProperty(property);

  if (vevent.hasProperty("rdate") && !vevent.hasProperty("rrule")) {
    vevent.addPropertyWithValue("rrule", new ICAL.Recur({ freq: "DAILY", count: 1 }));
  }

  return periods.map(({ start, end, duration }) => ({ start, end: end ?? endAfter(start, duration) }));
};
