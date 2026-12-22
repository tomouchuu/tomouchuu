import ICAL from "ical.js";
import { XMLParser } from "fast-xml-parser";
import * as Effect from "effect/Effect";
import { CalDavBadResponseError, davRequest, errorName, type CalDavError } from "./dav-request";

export interface TimeSlot {
  start: string; // ISO string
  end: string; // ISO string
  allDay?: boolean;
  startDate?: string; // YYYY-MM-DD, inclusive for all-day events
  endDate?: string; // YYYY-MM-DD, exclusive for all-day events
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
): Effect.fn.Return<TimeSlot[], CalDavError> {
  const auth = getBasicAuth(config.username, config.password);
  const calendarUrl = yield* discoverCalendarUrl(config, auth);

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
        <C:time-range start="${formatDavDate(startDate)}" end="${formatDavDate(endDate)}"/>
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

  return parseSlots(xmlText, startDate, endDate);
});

/**
 * Turns a CalDAV REPORT multistatus body into busy slots overlapping the range.
 * Pure and synchronous; only times leave this function, never event details.
 */
export function parseSlots(xmlText: string, startDate: Date, endDate: Date): TimeSlot[] {
  const doc = parseXml(xmlText);

  const multistatus = doc.multistatus;
  if (!multistatus) return [];

  const responseElements = multistatus.response;
  if (!responseElements) return [];

  const responses = Array.isArray(responseElements) ? responseElements : [responseElements];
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

  for (const res of responses) {
    const propstat = res.propstat;
    if (!propstat) continue;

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

        for (const vevent of vevents) {
          const event = new ICAL.Event(vevent);

          // Skip if the event is transparent (free) or cancelled.
          if (!isBusyComponent(vevent)) continue;

          // Recurrence exceptions are handled via their parent recurring event.
          if (event.isRecurrenceException()) continue;

          if (!event.isRecurring()) {
            addSlot(event.startDate, event.endDate);
            continue;
          }

          const iterator = event.iterator();
          let occurrence = iterator.next();
          let iterations = 0;

          while (occurrence) {
            const details = event.getOccurrenceDetails(occurrence);
            const occurrenceStartMs = details.startDate.toJSDate().getTime();

            if (occurrenceStartMs >= rangeEndMs) break;
            if (!isBusyComponent(details.item.component)) {
              occurrence = iterator.next();
              continue;
            }

            addSlot(details.startDate, details.endDate);
            occurrence = iterator.next();

            iterations += 1;
            if (iterations > 10000) {
              console.warn("Stopped expanding recurring event after 10000 occurrences");
              break;
            }
          }
        }
      } catch (e) {
        // The parser quotes the event's text in its message, so only the error's name is logged.
        console.error("[calendar] skipped an unreadable event", { error: errorName(e) });
      }
    }
  }

  return slots.sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
}
