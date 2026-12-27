import ICAL from "ical.js";

/**
 * Rewrites the dates an event lists itself (RDATE) into a form ical.js follows correctly. Returns
 * when each one with its own length ends, by its start in milliseconds. Needs `fillInZones` first.
 */
export const readExtraDates = (vevent: ICAL.Component): Map<number, ICAL.Time> => {
  const ends = new Map<number, ICAL.Time>();

  // ical.js can't sort periods among other dates and throws, so leave only their starts.
  for (const property of vevent.getAllProperties("rdate")) {
    if (property.type !== "period") continue;
    const periods = property.getValues() as ICAL.Period[];
    for (const period of periods) ends.set(period.start.toJSDate().getTime(), period.getEnd());
    vevent.removeProperty(property);
    for (const { start } of periods) vevent.addPropertyWithValue("rdate", start);
  }

  // Without a rule, ical.js leaves out the event's own start. A rule that gives only that adds it.
  if (vevent.hasProperty("rdate") && !vevent.hasProperty("rrule")) {
    vevent.addPropertyWithValue("rrule", new ICAL.Recur({ freq: "DAILY", count: 1 }));
  }

  return ends;
};
