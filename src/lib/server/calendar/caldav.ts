import ICAL from "ical.js";
import { XMLParser } from "fast-xml-parser";
import * as Effect from "effect/Effect";
import { CalDavBadResponseError, davRequest, errorName, type CalDavError } from "./dav-request";
import { endAfter, takePeriods } from "./extra-dates";
import { fillInZones } from "./zones";

export interface TimeSlot {
  start: string; // ISO string
  end: string; // ISO string
  allDay?: boolean;
  startDate?: string; // YYYY-MM-DD, inclusive for all-day events
  endDate?: string; // YYYY-MM-DD, exclusive for all-day events
}

export interface CalendarEvents {
  slots: TimeSlot[];
  /** Set when some events couldn't be read: dates without a busy time may not be free. */
  unreadable?: CalDavBadResponseError;
}

export interface CalDavConfig {
  username: string;
  password: string;
  calendarUrl?: string;
}

function getBasicAuth(username: string, password: string): string {
  return "Basic " + Buffer.from(`${username}:${password}`).toString("base64");
}

function parseXml(xml: string) {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@_",
    parseAttributeValue: true,
    removeNSPrefix: true
  });
  return parser.parse(xml);
}

function extractHref(xml: string, propName: string): string | null {
  const obj = parseXml(xml);

  const multistatus = obj.multistatus;
  if (!multistatus) return null;

  const response = multistatus.response;
  if (!response) return null;

  const responses = Array.isArray(response) ? response : [response];
  for (const res of responses) {
    const propstat = res.propstat;
    if (!propstat) continue;

    const propstats = Array.isArray(propstat) ? propstat : [propstat];
    for (const ps of propstats) {
      const status = ps.status;
      if (status && !status.includes("200")) continue;

      const prop = ps.prop;
      if (!prop) continue;

      const propValue = prop[propName];
      if (propValue) {
        const href = propValue.href;
        if (href) return href;
      }
    }
  }

  return null;
}

function extractCalendarUrls(xml: string): string[] {
  const obj = parseXml(xml);

  const multistatus = obj.multistatus;
  if (!multistatus) return [];

  const response = multistatus.response;
  if (!response) return [];

  const responses = Array.isArray(response) ? response : [response];
  const urls: string[] = [];

  for (const res of responses) {
    const propstat = res.propstat;
    if (!propstat) continue;

    const propstats = Array.isArray(propstat) ? propstat : [propstat];
    for (const ps of propstats) {
      const status = ps.status;
      if (status && !status.includes("200")) continue;

      const prop = ps.prop;
      if (!prop) continue;

      const resourcetype = prop.resourcetype;
      if (!resourcetype) continue;

      const calendar = resourcetype.calendar;
      if (calendar !== undefined) {
        const href = res.href;
        if (href) urls.push(href);
      }
    }
  }

  return urls;
}

const discoverCalendarUrl = Effect.fnUntraced(function* (
  config: CalDavConfig,
  auth: string
): Effect.fn.Return<string, CalDavError> {
  if (config.calendarUrl && config.calendarUrl !== "auto") {
    return config.calendarUrl;
  }

  const principalUrl = `https://caldav.fastmail.com/dav/principals/user/${config.username}/`;

  // Get calendar home
  const homeBody = `<?xml version="1.0" encoding="utf-8" ?>
<D:propfind xmlns:D="DAV:" xmlns:C="urn:ietf:params:xml:ns:caldav">
  <D:prop>
    <C:calendar-home-set/>
  </D:prop>
</D:propfind>`;

  const homeXml = yield* davRequest({
    url: principalUrl,
    method: "PROPFIND",
    auth,
    body: homeBody
  });
  const calendarHome = extractHref(homeXml, "calendar-home-set");

  if (!calendarHome) {
    return yield* new CalDavBadResponseError({
      method: "PROPFIND",
      url: principalUrl,
      reason: "Could not find calendar home"
    });
  }

  // Get calendars
  const calBody = `<?xml version="1.0" encoding="utf-8" ?>
<D:propfind xmlns:D="DAV:" xmlns:C="urn:ietf:params:xml:ns:caldav">
  <D:prop>
    <D:resourcetype/>
  </D:prop>
</D:propfind>`;

  const homeUrl = `https://caldav.fastmail.com${calendarHome}`;
  const calXml = yield* davRequest({ url: homeUrl, method: "PROPFIND", auth, body: calBody });
  const calendars = extractCalendarUrls(calXml);

  if (calendars.length === 0) {
    return yield* new CalDavBadResponseError({
      method: "PROPFIND",
      url: homeUrl,
      reason: "No calendars found"
    });
  }

  // Return first calendar
  return `https://caldav.fastmail.com${calendars[0]}`;
});

/**
 * Discovers the calendar (unless configured) and fetches busy slots in range.
 * Fails with a typed `CalDavError`; event parsing stays plain synchronous code.
 */
export const fetchCalendarEvents = Effect.fnUntraced(function* (
  config: CalDavConfig,
  startDate: Date,
  endDate: Date
): Effect.fn.Return<CalendarEvents, CalDavError> {
  const auth = getBasicAuth(config.username, config.password);
  const calendarUrl = yield* discoverCalendarUrl(config, auth);

  // The server may read a time without a zone as UTC, an hour after the real one in British Summer
  // Time, so ask for an hour more. `parseSlots` drops what is outside the range.
  const queryEnd = new Date(endDate.getTime() + 3_600_000);

  // Format dates for CalDAV query (UTC format)
  const formatDavDate = (date: Date) => {
    return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  };

  const queryBody = `<?xml version="1.0" encoding="utf-8" ?>
<C:calendar-query xmlns:C="urn:ietf:params:xml:ns:caldav" xmlns:D="DAV:">
  <D:prop>
    <D:getetag/>
    <C:calendar-data/>
  </D:prop>
  <C:filter>
    <C:comp-filter name="VCALENDAR">
      <C:comp-filter name="VEVENT">
        <C:time-range start="${formatDavDate(startDate)}" end="${formatDavDate(queryEnd)}"/>
      </C:comp-filter>
    </C:comp-filter>
  </C:filter>
</C:calendar-query>`;

  const xmlText = yield* davRequest({
    url: calendarUrl,
    method: "REPORT",
    auth,
    body: queryBody
  });

  let unreadable: CalDavBadResponseError | undefined;
  const slots = parseSlots(xmlText, startDate, endDate, () => {
    unreadable = new CalDavBadResponseError({ method: "REPORT", url: calendarUrl, reason: "Some events are unreadable" });
  });
  if (!slots) {
    return yield* new CalDavBadResponseError({
      method: "REPORT",
      url: calendarUrl,
      reason: "Not a calendar reply"
    });
  }
  return { slots, unreadable };
});

/**
 * Turns a CalDAV REPORT multistatus body into busy slots overlapping the range.
 * Pure and synchronous; only times leave this function, never event details.
 * Returns `undefined`, not "no busy times", when the body is not a calendar
 * reply (empty, or a maintenance page), is incomplete, has no readable event, or
 * has a series with too many repeats to follow.
 * Calls `onUnreadable` for each event it had to leave out.
 */
export function parseSlots(
  xmlText: string,
  startDate: Date,
  endDate: Date,
  onUnreadable?: () => void
): TimeSlot[] | undefined {
  const doc = parseXml(xmlText);
  if (typeof doc !== "object" || doc === null || !("multistatus" in doc)) return undefined;

  const responseElements = doc.multistatus?.response ?? [];
  const listed = Array.isArray(responseElements) ? responseElements : [responseElements];
  // 507: the server left events out of the reply (RFC 4791, 7.8).
  if (listed.some((res) => / 507\b/.test(String(res.status)))) return undefined;
  // 404: an event deleted while the server was answering.
  const responses = listed.filter((res) => !/ 404\b/.test(String(res.status)));
  const slots: TimeSlot[] = [];
  const rangeStartMs = startDate.getTime();
  const rangeEndMs = endDate.getTime();

  const formatDateOnly = (time: ICAL.Time) => {
    const year = String(time.year).padStart(4, "0");
    const month = String(time.month).padStart(2, "0");
    const day = String(time.day).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const isBusyComponent = (vevent: ICAL.Component) => {
    const transp = String(vevent.getFirstPropertyValue("transp") ?? "").toUpperCase();
    const status = String(vevent.getFirstPropertyValue("status") ?? "").toUpperCase();
    return transp !== "TRANSPARENT" && status !== "CANCELLED";
  };

  const addSlot = (startTime: ICAL.Time, endTime: ICAL.Time) => {
    const start = startTime.toJSDate();
    const end = endTime.toJSDate();
    const startMs = start.getTime();
    const endMs = end.getTime();

    if (startMs >= rangeEndMs || endMs <= rangeStartMs) return;

    const allDay = startTime.isDate && endTime.isDate;
    // A timed event without an end or a length takes no time, so it isn't busy.
    if (!allDay && endMs <= startMs) return;

    slots.push({
      start: start.toISOString(),
      end: end.toISOString(),
      allDay,
      ...(allDay
        ? {
            startDate: formatDateOnly(startTime),
            endDate: formatDateOnly(endTime)
          }
        : {})
    });
  };

  // Set when a series was not followed to the end of the range: any date could be missing a busy time.
  let cutOff = false;

  const instant = (time: ICAL.Time) => time.toJSDate().getTime();

  /** Adds one date of an event. ical.js counts a length (DURATION) by the clock, so that end is worked out here. */
  const addDate = ({ component }: ICAL.Event, start: ICAL.Time, end: ICAL.Time) => {
    if (!isBusyComponent(component)) return;
    const length = component.hasProperty("dtend") ? null : component.getFirstPropertyValue("duration");
    addSlot(start, length && !start.isDate ? endAfter(start, length as ICAL.Duration) : end);
  };

  /** Adds an event, or every repeat of it except the ones in `overrides`, which are added on their own. */
  const addSeries = (vevent: ICAL.Component, overrides: ICAL.Component[]) => {
    const periods = takePeriods(vevent);
    const event = new ICAL.Event(vevent, { exceptions: overrides });
    const overridden = new Set(
      overrides.map((override) => instant(override.getFirstPropertyValue("recurrence-id") as ICAL.Time))
    );

    // ical.js misses a removed date (EXDATE) that is both listed and given by the rule, so check here too.
    const exdates = vevent.getAllProperties("exdate").flatMap((exdate) => exdate.getValues() as ICAL.Time[]);
    const removedTimes = new Set(exdates.filter(({ isDate }) => !isDate).map(instant));
    const removedDays = new Set(exdates.filter(({ isDate }) => isDate).map(formatDateOnly));
    /** Whether a date was removed, or is added on its own because it was changed. */
    const isReplaced = (time: ICAL.Time) =>
      removedTimes.has(instant(time)) ||
      removedDays.has(formatDateOnly(time)) ||
      overridden.has(instant(time)) ||
      // The text matches too when the override's RECURRENCE-ID leaves out the time zone.
      time.toString() in event.exceptions;

    // Each period is busy for as long as it says, whatever else starts at the same time.
    if (isBusyComponent(vevent)) {
      for (const { start, end } of periods) if (!isReplaced(start)) addSlot(start, end);
    }

    if (!event.isRecurring()) {
      if (!isReplaced(event.startDate)) addDate(event, event.startDate, event.endDate);
      return;
    }

    // An override can also change every later repeat (RANGE=THISANDFUTURE), so a repeat due after
    // the range can start this much earlier, inside it.
    const lasting = overrides.map((override) => new ICAL.Event(override)).filter((override) => override.modifiesFuture());
    if (!isBusyComponent(vevent) && lasting.length === 0) return;
    const earliest = Math.max(0, ...lasting.map(({ recurrenceId, startDate }) => instant(recurrenceId) - instant(startDate)));

    const iterator = event.iterator();
    let iterations = 0;
    let previous: ICAL.Time | undefined;
    for (let repeat = iterator.next(); repeat; repeat = iterator.next()) {
      if (instant(repeat) >= rangeEndMs + earliest) break;

      // A date can be both listed and given by the rule: it is still one repeat.
      const repeated = previous?.isDate === repeat.isDate && instant(previous) === instant(repeat);
      previous = repeat;

      if (!repeated && !isReplaced(repeat)) {
        const details = event.getOccurrenceDetails(repeat);
        addDate(details.item, details.startDate, details.endDate);
      }

      iterations += 1;
      if (iterations > 10000) {
        console.warn("Stopped expanding recurring event after 10000 occurrences");
        cutOff = true;
        break;
      }
    }
  };

  let readable = responses.length === 0;

  for (const res of responses) {
    let read = false;
    const propstat = res.propstat ?? [];
    const propstats = Array.isArray(propstat) ? propstat : [propstat];
    for (const ps of propstats) {
      const status = ps.status;
      if (status && !status.includes("200")) continue;

      const prop = ps.prop;
      if (!prop) continue;

      let calendarData = prop["calendar-data"] || prop.calendarData;
      if (calendarData && typeof calendarData === "object") {
        calendarData = calendarData["#text"] || "";
      }
      if (!calendarData || typeof calendarData !== "string") continue;

      try {
        const jcal = ICAL.parse(calendarData);
        const comp = new ICAL.Component(jcal);
        const vevents = comp.getAllSubcomponents("vevent");
        vevents.forEach(fillInZones);

        const isOverride = (vevent: ICAL.Component) => vevent.hasProperty("recurrence-id");
        const uidOf = (vevent: ICAL.Component) => String(vevent.getFirstPropertyValue("uid") ?? "");
        const overrides = vevents.filter(isOverride);
        const removed = new Set<string>();

        for (const vevent of vevents) {
          if (isOverride(vevent)) continue;
          const uid = uidOf(vevent);
          addSeries(vevent, overrides.filter((override) => uidOf(override) === uid));
          for (const time of vevent.getAllProperties("exdate").flatMap((exdate) => exdate.getValues())) {
            removed.add(`${uid}|${instant(time as ICAL.Time)}`);
          }
        }

        // A changed repeat is an event of its own: it can be moved in or out of the range, be busy
        // in a free series, or be the only repeat this calendar was invited to.
        for (const override of overrides) {
          const repeat = instant(override.getFirstPropertyValue("recurrence-id") as ICAL.Time);
          if (removed.has(`${uidOf(override)}|${repeat}`)) continue;
          const event = new ICAL.Event(override);
          addDate(event, event.startDate, event.endDate);
        }
        read = true;
      } catch (e) {
        // The parser quotes the event's text in its message, so only the error's name is logged.
        console.error("[calendar] skipped an unreadable event", { error: errorName(e) });
      }
    }
    if (read) readable = true;
    else onUnreadable?.();
  }

  if (!readable || cutOff) return undefined;
  return slots.sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
}
