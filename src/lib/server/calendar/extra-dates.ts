import ICAL from "ical.js";

/** Makes ical.js count the event's own start when the event lists its dates (RDATE) and has no rule. */
export const addOwnStart = (vevent: ICAL.Component): void => {
  if (vevent.hasProperty("rdate") && !vevent.hasProperty("rrule")) {
    vevent.addPropertyWithValue("rrule", new ICAL.Recur({ freq: "DAILY", count: 1 }));
  }
};
