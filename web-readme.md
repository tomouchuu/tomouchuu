# TOMO@UCHUU Personal Site V11 - Svelte/Elysia -

Wild but I think I've wanted to try something in svelte for a while and after taking more of a look there are a few similarities with how I work in ember with the day job so I'm giving it a go!
Still using elysia for the backend cause eden is cool, comfy anime mascot and I wanna support the dev so the more things that use it the better right?

Though if I was to do a new version of this again, I'd maybe switch from elysia to just svelte and then use pnpm and go a bit more into the vite+ place because I kinda feel like that's the direction we'll go at my day job.

## Development

Install dependencies and start Vite with Bun:

```sh
bun install
bun run dev
```

The now-playing widget reads `/api/nowplaying`, which needs no API keys or
`.dev.vars`:

- **Cider first.** The Worker fetches Thomas's public Cider "link" share
  (`CIDER_LINK_URL` in `src/routes/api/[...slugs]/cider.ts`) and maps it to the
  track, artist(s), album, Apple Music links and 300×300 artwork from
  `mzstatic.com`. The id at the end of that URL is what grants access, so it
  lives in that one constant: rotate the link in Cider and update it there.
  The browser never calls Cider directly.
- **ListenBrainz fallback.** If Cider fails (network error, 3 s timeout,
  non-OK status, unexpected JSON) or reports nothing playing (paused, stopped,
  offline), the route falls back to public ListenBrainz data: playing now,
  then the last listen (`/api/listenbrainz/latest` still serves that alone).
  Each of those requests gets 3 seconds.
- **Polling and caching.** Each Worker isolate keeps Cider's answer for 5
  seconds (in-memory, failures included) and ListenBrainz's for 30.
  Simultaneous requests each do their own lookup, because Workers can't share
  one between requests. `/api/nowplaying` responds with
  `Cache-Control: public, max-age=5`. The widget polls every 10 seconds and
  stops while the tab is hidden.

## Link previews

`src/lib/components/social-preview` gives each public page its Open Graph tags,
in the language of the address (`/ja/...` is Japanese). The pictures in
`static/og/` are drawn by `node scripts/og.ts`. Wording and pictures are fixed,
because other services keep copies: nothing live, and nothing from the calendar.
`scripts/site.ts` fails if a page loses its tags or a picture isn't served.

## Busy/free calendar (`/calendar`)

`/calendar` shows Thomas's Fastmail calendar as busy/free only (moved from
uchuudev/busy-calendar). The page asks `GET /api/calendar?start&end` (ISO
date-times) for each visible month plus a week either side, and shows a month
grid, the day's busy times (sidebar on desktop, drawer on phones) and a time
zone switch (London, Tokyo or the viewer's own zone), kept in the URL as
`?month=YYYY-MM&timezone=<IANA zone>`. It is server-rendered, not prerendered.

- **Privacy.** The Worker logs in to Fastmail CalDAV, runs a time-range
  `REPORT` and returns `{ slots: [{ start, end, allDay?, startDate?, endDate? }], today }`
  (all-day: `startDate` inclusive, `endDate` exclusive, `YYYY-MM-DD`). Only
  times and the all-day flag leave the server: no titles, descriptions,
  locations or attendees. Transparent (free) and cancelled events are dropped.
  Logs carry error tags, names and status codes, never the calendar URL,
  credentials or error messages that could quote an event. CI proves this
  on the built Worker with a fake Fastmail whose private fields all contain a
  marker word: `bun run build && node scripts/site.ts` (`scripts/site.ts`).
- **Visible dates.** The calendar covers today, by the date in London, to the
  same day three months ahead (`getVisibleDates` in `src/lib/calendar/dates.ts`).
  The API returns nothing outside those dates, whatever range is asked for, and
  cuts slots that cross either end. It also returns `today`, which the page's
  days and month buttons follow; a link to any other month opens the current
  one. In zones behind London the last day is left out, because its busy times
  would be incomplete.
- **Time zones.** A time without a zone, or with an unknown one, is read as
  London time. A zone that is named but not defined in Fastmail's reply is
  looked up by its IANA name (`src/lib/server/calendar/zones.ts`).
- **Sample times on previews.** Worker Previews show made-up busy times
  (`src/lib/server/calendar/sample-slots.ts`) and never contact Fastmail. The
  real calendar needs both a production build (`cloudflare.config.ts` sets
  `CALENDAR_SOURCE` to `live`, and to `sample` for `cf previews deploy`) and the
  production address or localhost (`src/lib/server/calendar/source.ts`).
  Anything else gets sample times, except the production address without `live`,
  which answers `503`. To check it on a built Worker:
  `CLOUDFLARE_PREVIEW_BUILD=true bun run build && node scripts/site.ts`.
- **Secrets** (names only; set them as Worker secrets, never in files):
  `FASTMAIL_USERNAME`, `FASTMAIL_APP_PASSWORD` (a Fastmail app password with
  CalDAV access) and `FASTMAIL_CALENDAR_URL` (a CalDAV calendar URL, or `auto`
  for the first calendar). They are declared in `src/env.ts` (read through
  `$app/env/private`) and as `bindings.secret()` in `cloudflare.config.ts`.
  Production: `bunx wrangler secret put <NAME> --name tomouchuu` for each. It asks
  for the value and hides what you type, so the value stays out of the shell
  history and the process list; don't pass or pipe it on the command line.
  Wrangler has its own login (`bunx wrangler login`). Previews don't use them: leave them out
  of the dashboard's **Previews Base**. A production Worker without them still
  serves every page;
  `/api/calendar` answers `503 { error: "Calendar service is not configured" }`
  and the page shows its error state.
- **Caching.** One lookup covers all visible dates, and each Worker isolate
  answers any range from it for 60 seconds (failures are not cached).
  Simultaneous requests each do their own lookup, because Workers can't share
  one between requests. Responses carry `Cache-Control: public, max-age=60`.
- **Requests to Fastmail.** An isolate sends at most 30 in any 60 seconds,
  retries included (`MAX_REQUESTS_PER_MINUTE` in `dav-request.ts`). After that
  the API answers `503` and the page says the calendar is unavailable. The
  count lives in memory per isolate, so it is not a total for the whole site.
- **Rate limiting.** 60 requests a minute per client IP (`cf-connecting-ip`),
  answered with `429` and `Retry-After`. The counts live in memory per isolate,
  so the limit is best-effort.
- **Errors.** Bad or missing `start`/`end`, an end before the start or a range
  over 100 days: `400`. If an event can't be read, a range without busy times is
  a `502` instead of looking free. An event with over 10,000 repeats up to the visible dates
  makes every range a `502`, because its later repeats are unknown. Fastmail rejecting the credentials: `503`; unreachable
  or an unexpected answer (such as a maintenance page or an empty reply): `502`; over 8 seconds (retries included): `504`.
  Every error body is `{ error }`.
- **Headers.** `/calendar` (also `/ja/calendar`) and `/api/calendar` get `X-Content-Type-Options:
  nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` and
  `X-Frame-Options: DENY` (`src/lib/server/calendar/headers.ts`). There is no
  site-wide CSP on purpose: it could break artwork, fonts or other pages.

### Effect

The calendar's server code (`src/lib/server/calendar/`) is written with
[Effect](https://effect.website) 4: tagged errors (`Data.TaggedError`) for
timeouts, rejected credentials, network failures and bad responses; each
CalDAV request retries transient failures twice with exponential backoff
(200 ms, 400 ms) inside an 8 second timeout that aborts the in-flight fetch. The Elysia route runs it with
`Effect.runPromise` and maps the tagged errors to HTTP statuses.

Import Effect **by subpath only** (`import * as Effect from "effect/Effect"`),
never from the `effect` barrel: the Worker bundle step does not tree-shake the
barrel. `effect` is pinned to an exact version, with `@effect/vitest` on the
same version; tests use `it.effect` and `TestClock` for retries and timeouts.

## Cloudflare Workers

The SvelteKit app runs on Cloudflare Workers with Static Assets, built by
`@sveltejs/adapter-cloudflare` and deployed with the
[`cf` CLI](https://developers.cloudflare.com/cf/).

```sh
bun run build && node node_modules/vite/bin/vite.js preview # serve the built Worker locally in workerd
bun run preview       # build and create a Worker Preview (cf previews deploy)
bun run deploy        # build and deploy to production (cf deploy)
bun run cf-typegen    # write binding and runtime types to .cloudflare/types
```

Start the local preview with `node`: `.bunfig.toml` makes `bun run` use Bun, and
`vite preview` (so `bun run preview:local` too) never answers under Bun.

The Worker is configured in `cloudflare.config.ts`. `bun run build` writes the
Cloudflare Build Output to `.cloudflare/output/`. The custom domain is
production-only; observability applies to production and Previews.
The `workers.dev` route (`workersDev: false`) and Preview/Version URLs
(`previewUrls: false`) are also set there and re-applied on every `cf deploy`,
so they override the Preview URLs toggle in the Cloudflare dashboard: change
them in `cloudflare.config.ts`, not in the dashboard.

Apart from the calendar's Fastmail secrets (above), the Worker needs no
secrets. If the now-playing widget only shows ListenBrainz
data, check the Worker logs for `[cider]` lines (Cider unreachable, timed out,
non-OK or unparseable). If it shows "Could not load ListenBrainz data", both
sources failed: `[listenbrainz]` lines say whether ListenBrainz was
unreachable, returned a non-OK HTTP status or sent a body the site couldn't
parse.

For automatic deployments, connect this GitHub repository in Cloudflare
Workers Builds. Use `bun run build` as the build command, `bun run deploy` as
the deploy command and `bun run preview` as the preview command. `cf` needs
Node.js 22.23+, 24.22+ or 26.12+ (the Workers Builds image ships 24.22.1).
Cloudflare Web Analytics can be enabled from the domain dashboard without a
client SDK.
