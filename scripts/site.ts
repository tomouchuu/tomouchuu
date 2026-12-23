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
import { createServer, request as httpRequest, type Server } from "node:http";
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

/** Ranges starting in these years make the fake Fastmail fail in each way the Worker logs differently. */
const FAILURES: Record<string, { status: number; logged: string }> = {
  "2031": { status: 502, logged: "CalDavBadResponseError" }, // an error page
  "2032": { status: 503, logged: "CalDavAuthError" }, // a rejected login
  "2033": { status: 502, logged: "CalDavNetworkError" }, // a dropped connection
  "2034": { status: 500, logged: "[calendar] unexpected failure" }, // a reply that is not valid XML
  "2035": { status: 502, logged: "Not a calendar reply" }, // a maintenance page
  "2036": { status: 502, logged: "Not a calendar reply" }, // an empty reply
};

const icsDate = (ms: number) => new Date(ms).toISOString().slice(0, 10).replaceAll("-", "");

/** A timed and an all-day event ten days into whatever range was asked for, and an unparseable one. */
const calendarObjects = (rangeStart: number) => {
  const day = rangeStart + 10 * DAY_MS;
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
    event([`DTSTART:${icsDate(day)}T090000Z`, `DTEND:${icsDate(day)}T100000Z`]),
    event([`DTSTART;VALUE=DATE:${icsDate(day + 2 * DAY_MS)}`, `DTEND;VALUE=DATE:${icsDate(day + 3 * DAY_MS)}`]),
    `BEGIN:VCALENDAR\nBEGIN:VEVENT\n${CANARY} line the parser rejects\nEND:VEVENT\nEND:VCALENDAR`,
  ];
};

let reports = 0;
const fastmail = createServer((request, response) => {
  let body = "";
  request.on("data", (chunk) => (body += chunk));
  request.on("end", () => {
    reports += 1;
    const [, year, month, day] = /time-range start="(\d{4})(\d\d)(\d\d)/.exec(body) ?? [];
    if (year === "2033") {
      request.socket.destroy();
      return;
    }
    if (year === "2034") {
      response.writeHead(207).end(`<d:multistatus><d:response>${CANARY}</d:response><!-- ${CANARY}`);
      return;
    }
    if (year === "2035" || year === "2036") {
      response.writeHead(200).end(year === "2035" ? `<html><body><h1>${CANARY}</h1></body></html>` : "");
      return;
    }
    if (!year || year in FAILURES) {
      response.writeHead(year === "2032" ? 401 : 400).end(`${CANARY} error page`);
      return;
    }
    const objects = calendarObjects(Date.UTC(Number(year), Number(month) - 1, Number(day)));
    const answer =
      `<?xml version="1.0"?><d:multistatus xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav">${objects
        .map(
          (ics, i) =>
            `<d:response><d:href>/${CANARY}/${i}.ics</d:href><d:propstat><d:prop><c:calendar-data>${ics}</c:calendar-data></d:prop><d:status>HTTP/1.1 200 OK</d:status></d:propstat></d:response>`,
        )
        .join("")}</d:multistatus>`;
    // Slow in 2029, so that the requests of checkSimultaneousRequests overlap.
    setTimeout(() => response.writeHead(207, { "content-type": "application/xml" }).end(answer), year === "2029" ? 500 : 0);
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

const checkResponses = async (base: string) => {
  const range = (year: string) => `/api/calendar?start=${year}-03-01T00:00:00.000Z&end=${year}-04-01T00:00:00.000Z`;
  const paths = [
    "/",
    "/about",
    "/calendar",
    "/ja/calendar",
    "/calendar?month=2026-11",
    "/calendar/__data.json",
    "/api/calendar?start=nope&end=nope",
    ...Object.keys(FAILURES).map(range),
    range("2030"),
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
    const expected = path.includes("nope") ? 400 : (FAILURES[/start=(\d{4})/.exec(path)?.[1] ?? ""]?.status ?? 200);
    expectThat(status === expected, `GET ${path} answered ${status}, expected ${expected}`);
  }

  const last = bodies.at(-1)?.body ?? "";
  const payload = (last.startsWith("{") ? JSON.parse(last) : {}) as Record<string, unknown>;
  expectThat(Object.keys(payload).join() === "slots", `/api/calendar must return only "slots", got: ${Object.keys(payload)}`);
  const slots = Array.isArray(payload.slots) ? (payload.slots as Record<string, unknown>[]) : [];
  expectThat(slots.length === 2, `/api/calendar returned ${slots.length} slots, expected the 2 fake events`);
  for (const [key, value] of slots.flatMap((slot) => Object.entries(slot))) {
    expectThat(SLOT_FIELDS[key]?.(value) ?? false, `/api/calendar returned an unexpected slot field or value: ${key}`);
  }
};

const RANGE_2030 = "/api/calendar?start=2030-03-01T00:00:00.000Z&end=2030-04-01T00:00:00.000Z";

/** Asks as a visitor to `host` would; `fetch` doesn't allow setting that header. */
const getAs = (base: string, path: string, host: string) =>
  new Promise<{ status: number; body: string }>((resolve, reject) => {
    httpRequest(base + path, { headers: { host }, timeout: 20_000 }, (response) => {
      let body = "";
      response.on("data", (chunk) => (body += chunk));
      response.on("end", () => resolve({ status: response.statusCode ?? 0, body }));
    })
      .on("error", reject)
      .end();
  });

/** The calendar must answer with made-up times at `host`, without a single request to Fastmail. */
const checkSampleTimes = async (base: string, host: string) => {
  const before = reports;
  const { status, body } = await getAs(base, RANGE_2030, host);
  scan(`sample times at ${host}`, body);
  const payload = (body.startsWith("{") ? JSON.parse(body) : {}) as { slots?: Record<string, unknown>[] };
  const slots = payload.slots ?? [];
  // The fake Fastmail has 2 events a month, the sample calendar many more.
  expectThat(status === 200 && slots.length > 10, `GET ${RANGE_2030} at ${host} answered ${status} with ${slots.length} slots, expected the sample times`);
  for (const [key, value] of slots.flatMap((slot) => Object.entries(slot))) {
    expectThat(SLOT_FIELDS[key]?.(value) ?? false, `the sample times at ${host} have an unexpected slot field or value: ${key}`);
  }
  expectThat(reports === before, `the Worker asked Fastmail for events at ${host}, where it must show sample times`);
};

/** Visitors who open the same month at the same moment must all get it. */
const checkSimultaneousRequests = async (base: string) => {
  const path = RANGE_2030.replaceAll("2030", "2029");
  const statuses = await Promise.all(
    Array.from({ length: 10 }, async () => {
      const response = await fetch(base + path, { signal: AbortSignal.timeout(20_000) }).catch(() => undefined);
      await response?.arrayBuffer();
      return response?.status ?? "no answer";
    }),
  );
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
      if (name === "calendar") requests.push([`${address}?month=2026-11&timezone=Asia/Tokyo`]);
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

  await page.goto(`${base}/calendar?month=2026-11`);
  // The page asks from 25 October, so the fake events are on 4 and 6 November.
  const busyDay = page.getByRole("button", { name: /November 4, 2026, busy/ });
  await busyDay.click({ timeout: 15_000 }).catch(() => problems.push(`${name}: 4 November is not shown as busy`));
  await page
    .getByText("9:00 AM – 10:00 AM")
    .filter({ visible: true })
    .waitFor({ timeout: 5_000 })
    .catch(() => problems.push(`${name}: the busy time of 4 November is not shown`));
  await Promise.all(bodies);
  scan(`the rendered calendar (${name})`, await page.content());
  await page.close();
};

type Theme = "light" | "dark";
type Shot = { name: string; path: string; viewport: { width: number; height: number }; theme: Theme; approved?: [section: string, caption: string] };

const SHOTS: Shot[] = (["light", "dark"] as const).flatMap((theme): Shot[] => {
  const Theme = theme === "light" ? "Light" : "Dark";
  return [
    { name: `home-desktop-${theme}`, path: "/", viewport: { width: 1440, height: 900 }, theme, approved: ["3. Home fits", `1440×900 ${theme}`] },
    { name: `home-phone-${theme}`, path: "/", viewport: PHONE, theme, approved: ["3. Home on a phone", `390×844 ${theme}`] },
    { name: `about-desktop-${theme}`, path: "/about", viewport: { width: 1280, height: 800 }, theme, approved: ["About, desktop", Theme] },
    { name: `about-phone-${theme}`, path: "/about", viewport: PHONE, theme, approved: ["About, mobile", Theme] },
    { name: `calendar-desktop-${theme}`, path: "/calendar?month=2026-11", viewport: { width: 1280, height: 800 }, theme },
    { name: `calendar-phone-${theme}`, path: "/calendar?month=2026-11", viewport: PHONE, theme },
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
  const take = async (sheet: Page, { name, path, viewport, theme, approved }: Shot) => {
    const page = await browser.newPage({ viewport, colorScheme: theme, reducedMotion: "reduce", locale: "en-GB", timezoneId: "Europe/London" });
    // Fixed data, so a difference from the approved picture is a difference in the page.
    await page.route("**/api/nowplaying", (route) => route.fulfill({ json: nowPlaying }));
    await page.goto(base + path, { waitUntil: "networkidle" });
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
  } finally {
    worker.stop();
    fastmail.close();
  }
  scan("the Worker's logs", worker.output.join(""));
  finish("Sample calendar check passed: the preview build shows made-up times and never contacts Fastmail.");
}
const browser = await chromium.launch();
try {
  await checkSampleTimes(worker.base, PREVIEW_HOST);
  await checkSimultaneousRequests(worker.base);
  await checkResponses(worker.base);
  await checkPreviews(worker.base);
  await checkInBrowser(browser, worker.base, "desktop", { width: 1280, height: 800 });
  await checkInBrowser(browser, worker.base, "phone", PHONE);
  if (process.argv.includes("--shots")) await takeShots(browser, worker.base);
} finally {
  await browser.close();
  worker.stop();
  fastmail.close();
}

const logs = worker.output.join("");
scan("the Worker's logs", logs);
expectThat(reports > 0, "the Worker never asked the fake Fastmail for events");
for (const { logged } of Object.values(FAILURES)) {
  expectThat(logs.includes(logged), `the Worker did not log "${logged}", so that log was not checked`);
}
expectThat(logs.includes("[calendar] skipped"), "the Worker logged nothing for an unreadable event, so its logs were not checked");

finish(
  "Preview check passed: every public page has its tags and picture.",
  "Calendar privacy check passed: only busy times reached the pages, page data, API, browser and logs.",
);
