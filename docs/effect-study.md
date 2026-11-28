# Effect / Effect UI study: `personal` (tomo.uchuu.dev)

Status: study only. No code was changed for this document.
Date: 2026-11-28

## 1. What this repo is

A single-app **personal website** (v11) served at `tomo.uchuu.dev`. It is not a monorepo and has no scripts or CLI tools.

| Area | What it uses |
| --- | --- |
| Framework | SvelteKit 2 + Svelte 5 runes, Vite 8, Bun |
| Hosting | Cloudflare Workers via `@sveltejs/adapter-cloudflare` (`wrangler.jsonc`) |
| API | Elysia mounted under a SvelteKit catch-all (`src/routes/api/[...slugs]/+server.ts`, `src/lib/server/api.ts`), with `aot: false` because Workers block `new Function` |
| API client | Eden Treaty (`src/lib/queries/index.ts`), so client calls are typed end to end |
| Client data | TanStack Svelte Query: SSR prefetch in `src/routes/+page.ts`, polling every 2 min in components |
| UI | shadcn-svelte (`avatar`, `breadcrumb`, `button`, `separator`, `skeleton`), Tailwind 4, mode-watcher, Paraglide i18n (en/ja) |
| Tests | Vitest 5, with a browser project (Playwright Chromium) and a node project; CI in `.github/workflows/test.yml` |

The app has about 75 tracked source files. It has two pages and two upstream integrations:

- **Home** (`src/routes/+page.svelte`) shows a Discord presence status dot and location, the current Last.fm track, and social links.
- **About** (`src/routes/about/+page.svelte`, `prerender = true`) shows static bio text plus a work timeline.
- **`/api/personal`** (`src/routes/api/[...slugs]/personal.ts`) makes one Lanyard fetch and merges it with hard-coded profile and work data.
- **`/api/lastfm/{latest,album,artist,track}`** (`src/routes/api/[...slugs]/lastfm.ts`) is a thin proxy over the Last.fm REST API that injects `LASTFM_API_KEY`.

Config is one secret (`LASTFM_API_KEY`), read through `$env/dynamic/private` with a guard at `lastfm.ts:4`.

The README (`web-readme.md`) says Thomas picked Svelte to learn it and keeps Elysia because he likes Eden and wants to support its author. Any recommendation has to respect both choices.

## 2. Where async work and errors live today

Almost all of the real effectful code is in three files:

### `src/routes/api/[...slugs]/lastfm.ts` (server)
- Four handlers repeat the same URL build, `fetch`, `response.json()` and mapping code (lines 44–175).
- No handler checks `response.ok`. Last.fm returns `{ error, message }` JSON for a bad key or a rate limit. For `/latest`, `data.recenttracks.track` (line 163) then throws a `TypeError` instead of a meaningful error.
- The return types say `Promise<X | Error>`, but the handlers actually *throw*. The `| Error` part is noise, and Eden infers it into the client type.
- Responses are `any`. `parseInt(userplaycount ?? "0")` and `latestTrack["@attr"]?.nowplaying` (which Last.fm sends as the *string* `"true"`) are not validated.
- There are no timeouts and no caching. Each visitor's poll (every 2 min, `last-fm/index.svelte:14`) causes 4 Last.fm calls.

### `src/routes/api/[...slugs]/personal.ts` (server)
- The Lanyard fetch has no `ok` check, no timeout and no fallback. If Lanyard is down, or `kv.location` is unset (line 18), the whole endpoint fails, along with the static profile data bundled with it (name, socials, work history).

### `src/lib/queries/last-fm.ts` (client and SSR)
- It makes four calls one after another. `album`, `artist` and `track` don't depend on each other and could run concurrently.
- **Latent bug:** Eden returns `{ data, error, status, ... }` and does not throw on HTTP errors. The `resp?.data ?? resp` fallback (lines 26, 47–49) means that when `data` is `null`, the *whole Eden response object* is used as the value. It is truthy, so the `"No initial data"` / `"No data found"` guards (lines 32, 52) never fire. When Last.fm fails, the widget then renders `" by  from  for the 1st time"` instead of its error state. The `as { data?: … }` casts (lines 23–45) are what hide this from the type checker.

### Smaller things
- `src/lib/components/about/timeline/index.svelte:9` fetches `/api/personal` in `onMount` with its own hand-rolled status state, bypassing the QueryClient. The About page is prerendered, yet it does a live Lanyard call just to show static work history.
- `src/routes/api/[...slugs]/lastfm.spec.ts` mocks `$env/static/private`, but the code uses `dynamic`. Its tests re-implement the mapping inline rather than calling the handlers, so they don't exercise `lastfm.ts`.
- `server.spec.ts` stubs `Function` to prove no code generation happens at request time. This is a useful guard if any new library is added on the server.

## 3. Effect: where it would genuinely help

All of these are **server-side, in the Worker**. Nothing here needs Effect in the browser bundle.

1. **A `LastFm` service around the upstream API** (new `src/lib/server/lastfm.ts`, called from `lastfm.ts`).
   - One `request(method, params)` Effect replaces four copies of the same code.
   - `Schema` decodes the Last.fm payloads, including `userplaycount` string→number and `nowplaying` `"true"`→boolean. Last.fm's `{ error, message }` shape decodes into a tagged error.
   - Typed errors (`LastFmConfigError`, `LastFmHttpError`, `LastFmNotFound`, `LastFmDecodeError`) map to proper HTTP statuses in one place.
   - `Effect.timeout` and `Effect.retry(Schedule.exponential…)` handle the cases that currently hang or throw `TypeError`.
   - Handlers stay Elysia handlers and call `Effect.runPromise(...)`, so the Eden contract and types don't change.
   - This is the best fit in the repo: it is the most duplicated, least-validated code, and it is exactly the kind of problem Effect is for.

2. **One fan-out endpoint for "now playing"** (optional follow-up). Today the client makes 4 round trips. A server-side `GET /api/lastfm/now` could run `latest`, then `Effect.all([album, artist, track], { concurrency: "unbounded" })`, with `Effect.option` on each. A missing album would then degrade one link instead of failing the widget. This would also let `src/lib/queries/last-fm.ts` shrink to a single typed Eden call, which removes the unwrap bug at its source.

3. **Graceful degradation in `/api/personal`**. `Effect.timeout` plus `Effect.catchAll` around the Lanyard call would return the static profile with `status: "offline"` and no location when Lanyard fails.

4. **Testability via Layers**. Today's tests mock `@elysiajs/eden` wholesale or re-implement the logic. A `LastFm` service with a test Layer (or a mocked `HttpClient`) would let the specs call the real decoding and error mapping.

5. **`Config.redacted("LASTFM_API_KEY")`** would turn the missing-key case into a typed config error. This is minor, since the existing guard already works.

## 4. Effect: where it would not help (keep as is)

- **Svelte components and TanStack Query.** Query already handles caching, polling, retries, SSR hydration and pending/error states. Effect has no first-class Svelte runes integration, and wrapping `createQuery` in Effect adds a layer for no gain. Keep `fetchLastfmData` and `fetchPersonalData` as plain Promises over Eden.
- **Replacing Elysia/Eden with `@effect/platform` HttpApi.** This is technically possible and would give a schema-first API with a derived client. But it contradicts the stated preference in `web-readme.md` and means rewriting a working API of ~5 routes. Not worth it.
- **The client-side unwrap bug.** It is a 10-line plain-TypeScript fix: check `resp.error` and drop the casts. Pulling Effect into the browser bundle for it would be the wrong trade.
- **Upstream caching.** Workers isolates are short-lived, so an in-memory `Effect.Cache` would rarely hit. `Cache-Control` headers or the Workers Cache API on the API responses are the right tool here.
- **i18n, theme/language toggles, static About content, social icons.** These have no async work or error paths worth modelling.
- **The timeline `onMount` fetch.** The fix is to move work history to static data (or `createQuery`) so the prerendered page doesn't need a live call. That is not an Effect problem.

## 5. Effect UI: fit

**Poor fit.** Effect UI is its own view layer: Elm-style Components rendered by its own hosts, with its own SSR Vite plugin, router, query cache and headless kit. Using it here would mean replacing Svelte, SvelteKit, shadcn-svelte, TanStack Query and the Cloudflare adapter integration on a site whose whole point is learning Svelte. It would do that for a UI with about four small components and two polled queries, where state complexity is not the problem.

It is also in public preview and not on npm. Its incremental-adoption path (`BrowserHost.defineElement` to ship a Component as a custom element) could in theory host the Last.fm widget inside Svelte. That would mean two reactive runtimes on a two-page site, which isn't justified. If Thomas wants to try Effect UI, a separate sandbox or a hypothetical v12 rewrite is the honest place to do it, not this repo.

## 6. Cost and risk

| Item | Assessment |
| --- | --- |
| Size of change | Small. The server work in §3.1–3.3 touches 2–3 files (~200 lines today). |
| Bundle / Worker size | Effect is tree-shakeable. Keeping it server-only adds tens of KB to the Worker bundle, well within Workers limits. Keep `effect` imports out of `src/lib/queries/*` and components so the browser bundle is unaffected. |
| Workers compatibility | The runtime and Schema decoding are not expected to use `eval` / `new Function`. The existing `server.spec.ts` guard would catch a regression, so keep it and run it after adding Effect. Effect's core doesn't need `nodejs_compat` (it's already enabled anyway). |
| Two paradigms | Elysia handlers that call `Effect.runPromise` mix Promise and Effect code. That's acceptable for 5 handlers but should stay at that boundary. |
| Learning curve | This is the main real cost. For a personal site that may be the *point* (learning), but it isn't free. |
| Version churn | Effect UI's examples import Effect 4-style modules (`effect/reactivity`, `effect/testing`). If Effect is adopted with Effect UI in mind later, pick the major version that Effect UI targets to avoid a migration. For server-only use the current stable line is fine. |
| Reversibility | High. A service behind Elysia handlers can be swapped back to plain functions without touching the client. |

## 7. Recommendation

**Adopt Effect narrowly on the server, or not at all. Don't adopt Effect UI here.**

The site is small and mostly static. The real problems found (unchecked upstream responses, the Eden unwrap bug, Lanyard taking down the profile endpoint, upstream calls on every poll) can all be fixed in plain TypeScript. Effect only earns its keep if Thomas also wants to learn it. The Last.fm proxy is a good, contained place to do that, because it is the one spot with duplicated I/O, untyped payloads and multiple failure modes.

### Best first step

A **server-only Effect spike for the Last.fm upstream**:

1. Add `effect`. Create `src/lib/server/lastfm.ts` with a `LastFm` service that has one `request` function, Schemas for the four Last.fm response shapes plus the error shape, tagged errors, a timeout and a short retry.
2. Make the existing handlers in `src/routes/api/[...slugs]/lastfm.ts` call it via `Effect.runPromise`. Map tagged errors to statuses. Drop the `| Error` return types. Keep the routes and Eden types the same.
3. Rewrite `lastfm.spec.ts` to test the service against a mocked `fetch` or a test Layer. Confirm `server.spec.ts` still passes on Workers-like constraints.

Do this separately from the Effect work, because it doesn't need Effect: fix the client unwrap bug in `src/lib/queries/last-fm.ts` (check `resp.error`, remove the `as` casts). Also add `Cache-Control` to the Last.fm responses.

If the spike feels good, extend it to `/api/personal` (§3.3) and the combined `/api/lastfm/now` endpoint (§3.2). If it doesn't, the plain-TS version of the same cleanup is about as short and loses little.
