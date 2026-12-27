/**
 * Runs the BUILT Worker locally against a fake Fastmail and checks it like a visitor would.
 *
 *   bun run build && node scripts/site.ts           # calendar privacy check (CI runs this)
 *   bun run build && node scripts/site.ts --shots   # the same, plus screenshots next to the approved design
 *
 * Privacy: every private field of the fake calendar, and the fake account, contains
 * CANARY. The check fails if that word reaches a page, page data, an API response,
 * the browser or the Worker's logs, and also if the calendar stops showing busy
 * times (a check that sees no events proves nothing).
 *
 * Visible dates: whatever is asked for, only today (in London) to three months ahead may come back.
 *
 * Sample times: on a preview build (`CLOUDFLARE_PREVIEW_BUILD=true bun run build`) it checks instead
 * that the calendar shows made-up times and never contacts Fastmail. A production build must do the
 * same on a workers.dev address.
 *
 * Link previews: every public page must have its Open Graph tags in the HTML the server sends, with
 * the fixed wording and a picture that is really served. /calendar's must never vary.
 *
 * Start it with `node` (22.18 or newer), not `bun run`: `vite preview` never answers under Bun.
 */
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { createServer, request as httpRequest, type Server, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { chromium, type Browser, type Page } from "playwright";

const CANARY = "privatecanary";
const USERNAME = `${CANARY}@example.test`;
const PASSWORD = `${CANARY}-password`;
const NEEDLES = [CANARY, Buffer.from(`${USERNAME}:${PASSWORD}`).toString("base64").toLowerCase()];

/** Everything a slot may contain. A new field has to be added here on purpose. */
const SLOT_FIELDS: Record<string, (value: unknown) => boolean> = {
  start: (value) => /^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(String(value)),
  end: (value) => /^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(String(value)),
  allDay: (value) => typeof value === "boolean",
  startDate: (value) => /^\d{4}-\d\d-\d\d$/.test(String(value)),
  endDate: (value) => /^\d{4}-\d\d-\d\d$/.test(String(value)),
};

const OUT = ".site";
/** An address of the kind a Preview gets. */
const PREVIEW_HOST = "my-branch-tomouchuu.example.workers.dev";
const PHONE = { width: 390, height: 844 };
const DAY_MS = 86_400_000;

const problems: string[] = [];
const expectThat = (ok: boolean, problem: string) => {
  if (!ok) problems.push(problem);
};
const scan = (where: string, text: string) => {
  const haystack = text.toLowerCase();
  for (const needle of NEEDLES) {
    const at = haystack.indexOf(needle);
    if (at >= 0) problems.push(`private text in ${where}: …${text.slice(Math.max(0, at - 80), at + 60).replace(/\s+/g, " ")}…`);
  }
};

const listen = (server: Server) =>
  new Promise<number>((resolve) =>
    server.listen(0, "127.0.0.1", () => resolve((server.address() as AddressInfo).port)),
  );

/** A date in London, `YYYY-MM-DD`. */
const londonDate = (ms: number) => new Date(ms).toLocaleDateString("en-CA", { timeZone: "Europe/London" });
const TODAY = londonDate(Date.now());
const TODAY_MS = Date.parse(TODAY);
/** The date this many days from today. */
const dayFrom = (days: number) => new Date(TODAY_MS + days * DAY_MS).toISOString().slice(0, 10);
const monthFrom = (months: number, day: number) => {
  const [year, month] = TODAY.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1 + months, day)).toISOString().slice(0, 10);
};
/** The last date the calendar shows: the same day three months on, or that month's last. */
const LAST_DAY = [monthFrom(3, Number(TODAY.slice(8))), monthFrom(4, 0)].sort()[0];
/** Next month, always wholly visible, and the day in it when the fake account is busy at 9:00 UTC. */
const NEXT_MONTH = monthFrom(1, 1).slice(0, 7);
const BUSY_DAY = `${NEXT_MONTH}-10`;

const rangeFrom = (from: number, to: number) => `/api/calendar?start=${dayFrom(from)}T00:00:00.000Z&end=${dayFrom(to)}T00:00:00.000Z`;
/** Holds the fake calendar's two events of next month, and nothing else of it. */
const NORMAL_RANGE = rangeFrom(8, 68);

/** The ways the fake Fastmail can fail that the Worker logs differently. */
type Failure = { status: number; logged: string; answer: (response: ServerResponse) => void };
const FAILURES: Failure[] = [
  { status: 502, logged: "CalDavBadResponseError", answer: (response: ServerResponse) => response.writeHead(400).end(`${CANARY} error page`) },
  { status: 503, logged: "CalDavAuthError", answer: (response: ServerResponse) => response.writeHead(401).end(`${CANARY} rejected login`) },
  { status: 502, logged: "CalDavNetworkError", answer: (response: ServerResponse) => response.destroy() },
  {
    status: 500, // not valid XML
    logged: "[calendar] unexpected failure",
    answer: (response: ServerResponse) => response.writeHead(207).end(`<d:multistatus><d:response>${CANARY}</d:response><!-- ${CANARY}`),
  },
  { status: 502, logged: "Not a calendar reply", answer: (response: ServerResponse) => response.writeHead(200).end(`<html><body><h1>${CANARY}</h1></body></html>`) },
  { status: 502, logged: "Not a calendar reply", answer: (response: ServerResponse) => response.writeHead(200).end("") },
];
/** How the fake Fastmail fails now, if it does. */
let failing: Failure | undefined;
/** Whether it answers slowly, so that the requests of checkSimultaneousRequests overlap. */
let slow = false;

/** `YYYYMMDD`, some days after a `YYYY-MM-DD` date. */
const icsDate = (date: string, days = 0) => new Date(Date.parse(date) + days * DAY_MS).toISOString().slice(0, 10).replaceAll("-", "");

/**
 * The fake account's events, sent whatever range was asked for: a timed and an all-day one next
 * month, some before, after and across the ends of the visible dates, and an unparseable one.
 */
const calendarObjects = () => {
  const event = (times: string[]) =>
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//test//EN",
      `X-WR-CALNAME:${CANARY}`,
      "BEGIN:VEVENT",
      `UID:${CANARY}-uid`,
      "DTSTAMP:20260101T000000Z",
      ...times,
      `SUMMARY:${CANARY} title`,
      `LOCATION:${CANARY} place`,
      `DESCRIPTION:${CANARY} notes`,
      `ORGANIZER;CN=${CANARY}:mailto:${CANARY}@example.test`,
      `ATTENDEE;CN=${CANARY}:mailto:${CANARY}@example.test`,
      `URL:https://example.test/${CANARY}`,
      `CATEGORIES:${CANARY}`,
      `COMMENT:${CANARY}`,
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      "TRIGGER:-PT15M",
      `DESCRIPTION:${CANARY} alarm`,
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\n");
  return [
    event([`DTSTART:${icsDate(BUSY_DAY)}T090000Z`, `DTEND:${icsDate(BUSY_DAY)}T100000Z`]),
    event([`DTSTART;VALUE=DATE:${icsDate(BUSY_DAY, 2)}`, `DTEND;VALUE=DATE:${icsDate(BUSY_DAY, 3)}`]),
    event([`DTSTART:${icsDate(TODAY, -1)}T090000Z`, `DTEND:${icsDate(TODAY, -1)}T100000Z`]),
    event([`DTSTART;VALUE=DATE:${icsDate(TODAY, -5)}`, `DTEND;VALUE=DATE:${icsDate(TODAY, 1)}`]),
    event([`DTSTART:${icsDate(LAST_DAY)}T200000Z`, `DTEND:${icsDate(LAST_DAY, 1)}T060000Z`]),
    event([`DTSTART:${icsDate(LAST_DAY, 2)}T090000Z`, `DTEND:${icsDate(LAST_DAY, 2)}T100000Z`]),
    `BEGIN:VCALENDAR\nBEGIN:VEVENT\n${CANARY} line the parser rejects\nEND:VEVENT\nEND:VCALENDAR`,
  ];
};

let reports = 0;
const fastmail = createServer((request, response) => {
  let body = "";
  request.on("data", (chunk) => (body += chunk));
  request.on("end", () => {
    reports += 1;
    if (failing || !body.includes("<C:time-range ")) {
      (failing ?? FAILURES[0]).answer(response);
      return;
    }
    const objects = calendarObjects();
    const answer =
      `<?xml version="1.0"?><d:multistatus xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav">${objects
        .map(
          (ics, i) =>
            `<d:response><d:href>/${CANARY}/${i}.ics</d:href><d:propstat><d:prop><c:calendar-data>${ics}</c:calendar-data></d:prop><d:status>HTTP/1.1 200 OK</d:status></d:propstat></d:response>`,
        )
        .join("")}</d:multistatus>`;
    setTimeout(() => response.writeHead(207, { "content-type": "application/xml" }).end(answer), slow ? 500 : 0);
  });
});

/** Ends the run: lists the problems found, or says what passed. */
function finish(...passed: string[]): never {
  if (problems.length > 0) {
    console.error(`Site check failed:\n${[...new Set(problems)].map((problem) => `- ${problem}`).join("\n")}`);
    process.exit(1);
  }
  for (const line of passed) console.log(line);
  process.exit(0);
}

type Worker = { base: string; output: string[]; stop: () => void };

/** Serves the build in workerd, as `vite preview` does, with the fake account's secrets. */
const startWorker = async (fastmailPort: number, attemptsLeft = 3): Promise<Worker> => {
  const probe = createServer();
  const port = await listen(probe);
  await new Promise((resolve) => probe.close(resolve));

  const output: string[] = [];
  const child = spawn(
    process.execPath,
    ["node_modules/vite/bin/vite.js", "preview", "--host", "127.0.0.1", "--port", String(port), "--strictPort"],
    {
      detached: true, // its own process group, so stopping it also stops workerd
      env: {
        ...process.env,
        __VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS: PREVIEW_HOST, // else Vite answers 403 before the Worker does
        FASTMAIL_USERNAME: USERNAME,
        FASTMAIL_APP_PASSWORD: PASSWORD,
        FASTMAIL_CALENDAR_URL: `http://127.0.0.1:${fastmailPort}/dav/calendars/user/${encodeURIComponent(USERNAME)}/default/`,
      },
    },
  );
  child.stdout.on("data", (chunk) => output.push(String(chunk)));
  child.stderr.on("data", (chunk) => output.push(String(chunk)));
  const stop = () => {
    try {
      if (child.pid) process.kill(-child.pid, "SIGTERM");
    } catch {
      // Already gone.
    }
  };

  stopWorker = stop;

  const base = `http://127.0.0.1:${port}`;
  let answer = "nothing";
  for (let attempt = 0; attempt < 60 && child.exitCode === null; attempt++) {
    const response = await fetch(`${base}/calendar`, { signal: AbortSignal.timeout(5_000) }).catch(() => undefined);
    if (response?.ok) return { base, output, stop };
    if (response) {
      answer = `${response.status}: ${(await response.text()).replace(/\s+/g, " ").slice(0, 400)}`;
      break;
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  stop();
  // Two previews starting together race for the same debug port, and the loser answers 500 to
  // everything. A restart picks the next free one.
  if (attemptsLeft > 1 && answer.includes("address already in use")) return startWorker(fastmailPort, attemptsLeft - 1);
  throw new Error(`The preview server did not start. /calendar answered ${answer}\n${output.join("")}`);
};

/** Each failure must reach the visitor as an error, without private text. Runs before anything is cached. */
const checkFailures = async (base: string) => {
  for (const failure of FAILURES) {
    failing = failure;
    const response = await fetch(base + NORMAL_RANGE, { signal: AbortSignal.timeout(20_000) });
    scan(`the answer to "${failure.logged}"`, `${JSON.stringify([...response.headers])}\n${await response.text()}`);
    expectThat(response.headers.get("x-frame-options") === "DENY", `the answer to "${failure.logged}" lacks the calendar's response headers`);
    expectThat(response.status === failure.status, `"${failure.logged}" from Fastmail answered ${response.status}, expected ${failure.status}`);
  }
  failing = undefined;
};

const checkResponses = async (base: string) => {
  const paths = [
    "/",
    "/about",
    "/calendar",
    "/ja/calendar",
    `/calendar?month=${NEXT_MONTH}`,
    "/calendar/__data.json",
    "/api/calendar?start=nope&end=nope",
    NORMAL_RANGE,
  ];
  const bodies = await Promise.all(
    paths.map(async (path) => {
      const response = await fetch(base + path, { signal: AbortSignal.timeout(20_000) });
      const body = await response.text();
      scan(`GET ${path}`, `${JSON.stringify([...response.headers])}\n${body}`);
      if (/^(\/ja|\/api)?\/calendar(\?|$)/.test(path)) {
        expectThat(response.headers.get("x-frame-options") === "DENY", `GET ${path} lacks the calendar's response headers`);
      }
      return { path, status: response.status, body };
    }),
  );
  for (const { path, status } of bodies) {
    const expected = path.includes("nope") ? 400 : 200;
    expectThat(status === expected, `GET ${path} answered ${status}, expected ${expected}`);
  }

  const last = bodies.at(-1)?.body ?? "";
  const payload = (last.startsWith("{") ? JSON.parse(last) : {}) as Record<string, unknown>;
  expectThat(Object.keys(payload).join() === "slots,today", `/api/calendar must return only "slots" and "today", got: ${Object.keys(payload)}`);
  expectThat(payload.today === TODAY, "/api/calendar must return the date in London");
  const slots = Array.isArray(payload.slots) ? (payload.slots as Record<string, unknown>[]) : [];
  expectThat(slots.length === 2, `/api/calendar returned ${slots.length} slots, expected next month's 2 fake events`);
  for (const [key, value] of slots.flatMap((slot) => Object.entries(slot))) {
    expectThat(SLOT_FIELDS[key]?.(value) ?? false, `/api/calendar returned an unexpected slot field or value: ${key}`);
  }
};

/** Asks as a visitor to `host` would; `fetch` doesn't allow setting that header. */
const getAs = (base: string, path: string, host: string, cookie = "") =>
  new Promise<{ status: number; body: string }>((resolve, reject) => {
    httpRequest(base + path, { headers: { host, cookie }, signal: AbortSignal.timeout(20_000) }, (response) => {
      let body = "";
      response.on("error", reject);
      response.on("data", (chunk) => (body += chunk));
      response.on("end", () => resolve({ status: response.statusCode ?? 0, body }));
    })
      .on("error", reject)
      .end();
  });

/** The calendar must answer with made-up times at `host`, without a single request to Fastmail. */
const checkSampleTimes = async (base: string, host: string) => {
  const before = reports;
  const { status, body } = await getAs(base, NORMAL_RANGE, host);
  scan(`sample times at ${host}`, body);
  const payload = (body.startsWith("{") ? JSON.parse(body) : {}) as { slots?: Record<string, unknown>[] };
  const slots = payload.slots ?? [];
  // The fake Fastmail has 2 events a month, the sample calendar many more.
  expectThat(status === 200 && slots.length > 10, `GET ${NORMAL_RANGE} at ${host} answered ${status} with ${slots.length} slots, expected the sample times`);
  for (const [key, value] of slots.flatMap((slot) => Object.entries(slot))) {
    expectThat(SLOT_FIELDS[key]?.(value) ?? false, `the sample times at ${host} have an unexpected slot field or value: ${key}`);
  }
  expectThat(reports === before, `the Worker asked Fastmail for events at ${host}, where it must show sample times`);
};

/**
 * Whatever is asked for, only today to LAST_DAY may come back. An old or far-off month in the
 * address opens the current one, in both languages.
 */
const checkVisibleDates = async (base: string, host: string) => {
  // These are midnights in UTC. In summer London's day starts an hour earlier, so "to 0" would reach today.
  for (const [from, to] of [[-98, -1], [-95, 2], [60, 155], [100, 190]]) {
    const { status, body } = await getAs(base, rangeFrom(from, to), host);
    const { slots = [] } = (body.startsWith("{") ? JSON.parse(body) : {}) as { slots?: Record<string, string>[] };
    const where = `${from} to ${to} days from today at ${host}`;
    const reachesVisibleDates = from < 90 && to > 0;
    expectThat(status === 200 && slots.length > 0 === reachesVisibleDates, `asking for ${where} answered ${status} with ${slots.length} slots`);
    const inside = slots.every((slot) =>
      slot.startDate
        ? slot.startDate >= TODAY && slot.endDate <= dayFrom(Math.round((Date.parse(LAST_DAY) - TODAY_MS) / DAY_MS) + 1)
        : londonDate(Date.parse(slot.start)) >= TODAY && londonDate(Date.parse(slot.end) - 1) <= LAST_DAY,
    );
    expectThat(inside, `asking for ${where} returned a slot outside ${TODAY} to ${LAST_DAY}`);
  }

  for (const [path, locale] of [["/calendar", "en"], ["/ja/calendar", "ja"]]) {
    const month = (date: string) => new Date(date).toLocaleDateString(locale, { year: "numeric", month: "long", timeZone: "UTC" });
    for (const asked of ["2020-01", "9999-12"]) {
      const { status, body } = await getAs(base, `${path}?month=${asked}`, host, `PARAGLIDE_LOCALE=${locale}`);
      const right = status === 200 && body.includes(month(TODAY)) && !body.includes(month(`${asked}-01`));
      expectThat(right, `${path}?month=${asked} at ${host} (${status}) does not open the current month`);
    }
  }
};

/** Visitors who open a month at the same moment, before it is cached, must all get it. */
const checkSimultaneousRequests = async (base: string) => {
  slow = true;
  const statuses = await Promise.all(
    Array.from({ length: 10 }, async () => {
      const response = await fetch(base + NORMAL_RANGE, { signal: AbortSignal.timeout(20_000) }).catch(() => undefined);
      await response?.arrayBuffer();
      return response?.status ?? "no answer";
    }),
  );
  slow = false;
  expectThat(statuses.every((status) => status === 200), `10 simultaneous requests for one month answered ${statuses.join(", ")}`);
};

/** The page's preview tags, read from the raw HTML as a crawler does (no scripts, no cookies unless given). */
const previewTags = async (url: string, headers: Record<string, string> = {}) => {
  const response = await fetch(url, { headers, redirect: "manual", signal: AbortSignal.timeout(20_000) });
  const unescape = (text: string) =>
    text.replaceAll("&quot;", '"').replaceAll("&#39;", "'").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");
  const tags = [...(await response.text()).matchAll(/<meta (?:property|name)="((?:og|twitter):[^"]+)" content="([^"]*)"/g)];
  return { status: response.status, tags: tags.map(([, name, content]) => [name, unescape(content)]) };
};

const checkPreviews = async (base: string) => {
  const origin = "https://tomo.uchuu.dev";
  const pages = [
    { route: "+page.svelte", path: "/", name: "home" },
    { route: "about/+page.svelte", path: "/about", name: "about" },
    { route: "calendar/+page.svelte", path: "/calendar", name: "calendar" },
  ];
  const routes = readdirSync("src/routes", { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith("+page.svelte"));
  for (const route of routes) {
    expectThat(pages.some((page) => page.route === route), `src/routes/${route} is a new page: give it a preview and add it to checkPreviews`);
  }

  const checks = ["en", "ja"].flatMap((locale) => {
    const words = JSON.parse(readFileSync(`messages/${locale}.json`, "utf8")) as Record<string, string>;
    const site = `${words.thomas}@${words.uchuu}`;
    const wording: Record<string, [title: string, description: string]> = {
      home: [site, words.preview_home_description],
      about: [`${words.AboutPage} | ${site}`, words.preview_about_description],
      calendar: [`${words.calendar_title} | ${site}`, words.calendar_select_day],
    };
    return pages.map(async ({ path, name }) => {
      const address = locale === "ja" ? `/ja${path}`.replace(/\/$/, "") : path;
      const [title, description] = wording[name];
      const picture = `/og/${name}-${locale}.jpg`;
      const expected = JSON.stringify([
        ["og:type", "website"],
        ["og:url", origin + address],
        ["og:locale", locale === "ja" ? "ja_JP" : "en_GB"],
        ["og:title", title],
        ["og:description", description],
        ["og:image", origin + picture],
        ["og:image:type", "image/jpeg"],
        ["og:image:width", "1200"],
        ["og:image:height", "630"],
        ["og:image:alt", title],
        ["twitter:card", "summary_large_image"],
      ]);
      const other = locale === "ja" ? "en" : "ja";
      const requests: [string, Record<string, string>?][] = [[address], [address, { cookie: `PARAGLIDE_LOCALE=${other}` }]];
      if (name === "calendar") requests.push([`${address}?month=${NEXT_MONTH}&timezone=Asia/Tokyo`]);
      await Promise.all(
        requests.map(async ([request, headers]) => {
          const { status, tags } = await previewTags(base + request, headers);
          const got = JSON.stringify(tags);
          expectThat(status === 200 && got === expected, `GET ${request} (${status}) has the wrong preview tags.\n  expected ${expected}\n  got      ${got}`);
        }),
      );

      const response = await fetch(base + picture, { signal: AbortSignal.timeout(20_000) });
      const bytes = Buffer.from(await response.arrayBuffer());
      const served = response.status === 200 && response.headers.get("content-type") === "image/jpeg";
      const file = `static${picture}`;
      expectThat(served && existsSync(file) && bytes.equals(readFileSync(file)), `the preview picture ${picture} is not served (${response.status})`);
    });
  });
  await Promise.all(checks);
};

/** An hour (UTC) of BUSY_DAY as the page shows it in London. */
const timeOf = (hour: number) =>
  new Date(Date.parse(BUSY_DAY) + hour * 3_600_000)
    .toLocaleTimeString("en", { hour: "numeric", minute: "2-digit", timeZone: "Europe/London" })
    .replace(/\s/g, " ");

const checkInBrowser = async (browser: Browser, base: string, name: string, viewport: { width: number; height: number }) => {
  // Reduced motion: drawing the animated backdrop without a GPU is slow.
  const page = await browser.newPage({ viewport, reducedMotion: "reduce", locale: "en-GB", timezoneId: "Europe/London" });
  const bodies: Promise<void>[] = [];
  page.on("console", (message) => scan(`the ${name} browser console`, message.text()));
  page.on("response", (response) => {
    if (!response.url().startsWith(base)) return;
    // A body can be gone once the page has moved on; the page's own content is scanned too.
    bodies.push(response.text().then((text) => scan(`${response.url()} (${name})`, text), () => undefined));
  });

  await page.goto(`${base}/calendar?month=${NEXT_MONTH}`);
  const date = new Date(BUSY_DAY).toLocaleDateString("en", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
  const busyDay = page.getByRole("button", { name: `${date}, busy` });
  await busyDay.click({ timeout: 15_000 }).catch(() => problems.push(`${name}: ${date} is not shown as busy`));
  await page
    .getByText(`${timeOf(9)} – ${timeOf(10)}`)
    .filter({ visible: true })
    .waitFor({ timeout: 5_000 })
    .catch(() => problems.push(`${name}: the busy time of ${date} is not shown`));
  await Promise.all(bodies);
  scan(`the rendered calendar (${name})`, await page.content());
  await page.close();
};

type Theme = "light" | "dark";
type Shot = { name: string; path: string; viewport: { width: number; height: number }; theme: Theme; ready: string[]; approved?: [section: string, caption: string] };

const SHOTS: Shot[] = (["light", "dark"] as const).flatMap((theme): Shot[] => {
  const Theme = theme === "light" ? "Light" : "Dark";
  // What each page shows once its data is in. The portrait is hidden on About on a phone.
  const portrait = "main [data-slot=avatar-image]";
  const home = [portrait, "a.socials", "text=Example track"];
  const about = ["main ol.ribbon li"]; // not the breadcrumb
  const calendar = ["button[data-day]"];
  return [
    { name: `home-desktop-${theme}`, path: "/", viewport: { width: 1440, height: 900 }, theme, ready: home, approved: ["3. Home fits", `1440×900 ${theme}`] },
    { name: `home-phone-${theme}`, path: "/", viewport: PHONE, theme, ready: home, approved: ["3. Home on a phone", `390×844 ${theme}`] },
    { name: `about-desktop-${theme}`, path: "/about", viewport: { width: 1280, height: 800 }, theme, ready: [portrait, ...about], approved: ["About, desktop", Theme] },
    { name: `about-phone-${theme}`, path: "/about", viewport: PHONE, theme, ready: about, approved: ["About, mobile", Theme] },
    { name: `calendar-desktop-${theme}`, path: "/calendar", viewport: { width: 1280, height: 800 }, theme, ready: calendar },
    { name: `calendar-phone-${theme}`, path: "/calendar", viewport: PHONE, theme, ready: calendar },
  ];
});

/** The approved screenshots live in PR #44's artifact, not in the repository. */
const approvedImage = (() => {
  let html: string | undefined;
  return ([section, caption]: [string, string]): string | undefined => {
    html ??= (
      JSON.parse(
        execFileSync("gh", ["api", "repos/tomouchuu/tomouchuu/pulls/44/artifacts"], {
          encoding: "utf8",
          maxBuffer: 64 * 1024 * 1024,
          stdio: ["ignore", "pipe", "ignore"],
        }),
      ) as { body: string }[]
    )[0].body;
    const from = html.split("<h2>").find((part) => part.startsWith(section));
    const figure = from?.split("<figure").find((part) => part.includes(`<figcaption>${caption}`));
    return /src="(data:image[^"]+)"/.exec(figure ?? "")?.[1];
  };
})();

const nowPlaying = {
  source: "listenbrainz",
  nowPlaying: true,
  track: { name: "Example track" },
  artists: [{ name: "Example artist" }],
  album: { name: "Example album" },
};

const takeShots = async (browser: Browser, base: string) => {
  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(OUT);
  const take = async (sheet: Page, { name, path, viewport, theme, ready, approved }: Shot) => {
    const page = await browser.newPage({ viewport, colorScheme: theme, reducedMotion: "reduce", locale: "en-GB", timezoneId: "Europe/London" });
    // Fixed data, so a difference from the approved picture is a difference in the page.
    await page.route("**/api/nowplaying", (route) => route.fulfill({ json: nowPlaying }));
    // Not `networkidle`: Home asks a live service, and a slow answer would end the run.
    await page.goto(base + path, { waitUntil: "load" });
    await Promise.all(
      ready.map((selector) =>
        page
          .locator(selector)
          .first()
          .waitFor({ timeout: 10_000 })
          .catch(() => problems.push(`the screenshot ${name} was taken without ${selector}`)),
      ),
    );
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    // The stage backdrop is fixed to the window, so grow the window to the page instead of stitching.
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    await page.setViewportSize({ width: viewport.width, height: Math.max(height, viewport.height) });
    const image = await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true });
    await page.close();
    if (!approved) return;

    const reference = approvedImage(approved);
    if (!reference) throw new Error(`No approved picture "${approved.join(" / ")}" in PR #44's artifact`);
    await sheet.setContent(
      `<body style="margin:0;display:flex;gap:16px;align-items:flex-start;font:16px sans-serif">${[
        ["Approved (#44)", reference],
        ["Now", `data:image/png;base64,${image.toString("base64")}`],
      ]
        .map(([label, src]) => `<div><p>${label}: ${name}</p><img width="${viewport.width / (viewport.width > 1000 ? 2 : 1)}" src="${src}"></div>`)
        .join("")}</body>`,
    );
    await sheet.screenshot({ path: `${OUT}/compare-${name}.png`, fullPage: true });
  };
  const sheet = await browser.newPage({ viewport: { width: 1480, height: 600 } });
  for (const shot of SHOTS) await take(sheet, shot);
  console.log(`Screenshots: ${OUT}/*.png; side by side with the approved design: ${OUT}/compare-*.png`);
};

if (!existsSync(".cloudflare/output")) throw new Error("Nothing to check: run `bun run build` first");
const { buildContext } = JSON.parse(readFileSync(".cloudflare/output/v1/config.json", "utf8")) as { buildContext?: { isPreview?: boolean } };
const isPreviewBuild = buildContext?.isPreview === true;
const LIMIT_MS = 120_000;
let stopWorker = () => {};
setTimeout(() => {
  console.error(`Gave up after ${LIMIT_MS / 1000} s without a result: the site or the browser stopped answering. Nothing was proven.`);
  stopWorker();
  process.exit(1);
}, LIMIT_MS).unref();
const worker = await startWorker(await listen(fastmail));
if (isPreviewBuild) {
  try {
    await checkSampleTimes(worker.base, new URL(worker.base).host);
    await checkSampleTimes(worker.base, PREVIEW_HOST);
    await checkVisibleDates(worker.base, PREVIEW_HOST);
  } finally {
    worker.stop();
    fastmail.close();
  }
  scan("the Worker's logs", worker.output.join(""));
  finish("Sample calendar check passed: the preview build shows made-up times and never contacts Fastmail.");
}
let browser: Browser | undefined;
try {
  browser = await chromium.launch();
  await checkSampleTimes(worker.base, PREVIEW_HOST);
  await checkFailures(worker.base);
  await checkSimultaneousRequests(worker.base);
  const lookups = reports;
  await checkVisibleDates(worker.base, new URL(worker.base).host);
  expectThat(reports === lookups, "asking for other dates made the Worker look the calendar up again");
  await checkResponses(worker.base);
  await checkPreviews(worker.base);
  await checkInBrowser(browser, worker.base, "desktop", { width: 1280, height: 800 });
  await checkInBrowser(browser, worker.base, "phone", PHONE);
  if (process.argv.includes("--shots")) await takeShots(browser, worker.base);
} finally {
  await browser?.close();
  worker.stop();
  fastmail.close();
}

const logs = worker.output.join("");
scan("the Worker's logs", logs);
expectThat(reports > 0, "the Worker never asked the fake Fastmail for events");
for (const { logged } of FAILURES) {
  expectThat(logs.includes(logged), `the Worker did not log "${logged}", so that log was not checked`);
}
expectThat(logs.includes("[calendar] skipped"), "the Worker logged nothing for an unreadable event, so its logs were not checked");

finish(
  "Preview check passed: every public page has its tags and picture.",
  "Calendar privacy check passed: only busy times reached the pages, page data, API, browser and logs.",
);
