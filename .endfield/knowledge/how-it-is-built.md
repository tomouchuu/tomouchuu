# How it is built, tested, deployed (updated 18 Dec 2026 after PR #41; SvelteKit 3 + cf CLI)

## Stack
Bun 1.4.5 (`.bunfig.toml` has `[run] bun = true`, so `bun run` executes node-shebang CLIs such as `cf` under Bun), SvelteKit 3.5.2 / Svelte 5.60 (runes), vite-plugin-svelte 7.3, Vite 8.3.1 (pinned exactly + override; no recorded reason, Kit 3 only needs ^8.0.12; 8.4.x exists), Vitest + @vitest/browser + @vitest/browser-playwright 5.1.2 with Playwright 1.65.2 (Chromium), Elysia 1.4.30 + Eden 1.4.9, TanStack svelte-query 6, Tailwind 4.3.5, bits-ui/shadcn-svelte (1.8.2 CLI, reads `#lib` from package.json `imports`), Paraglide i18n (en/ja, generated + gitignored), TypeScript 6 with `svelte-check` 4.7.9 `--tsgo`, `@types/bun` 1.4.5, `@types/node` ^24, `@sveltejs/adapter-cloudflare` 10.0.0, Cloudflare `cf` 1.0.0 (devDependency). **No wrangler** in the repo (adapter 10 ships its own copy as a dependency).

## Layout
- `src/routes/`: `+layout`, `+page` (home: avatar, Discord status from Lanyard, location, now-playing widget, socials), `about/` (bio in en/ja + History timeline from `/api/personal` `work[]`), `api/[...slugs]/` (`+server.ts`, `cider.ts`, `listenbrainz.ts`, `nowplaying.ts`, `personal.ts`, specs, `fixtures/cider.ts`).
- `src/lib/` (import alias is `#lib`, not `$lib`; `components.json` also uses `#lib`): `components/` (about/timeline, homepage/{now-playing,status}, locale-watcher, socials, toggles, shadcn `ui/`), `queries/` (`nowplaying.ts`, `personal.ts`), `server/api.ts` (the Elysia app), `theme/` (System/Light/Dark logic + `ThemeWatcher`; inline script in `src/app.html` sets the `.dark` class before first paint). Test wrappers `src/test/*.svelte`. `docs/screenshots/` holds older PR screenshots (new ones go in PR artifacts).
- Root: `cloudflare.config.ts` (Worker config for cf: name `tomouchuu`, compatibility date, `nodejs_compat`, ASSETS binding, observability, route `tomo.uchuu.dev`, `workersDev: false`, `previewUrls: true`, previews), `vite.config.ts` (SvelteKit config folded in; no `svelte.config.js`), `project.inlang/`, `AGENTS.md`, `README.md` (GitHub profile text), `web-readme.md` (site readme, describes cf and the data sources). No `wrangler.jsonc`, no CLAUDE.md.
- `/api/personal`: hardcoded profile data + Lanyard (Discord); never throws on Lanyard failure.
- **Now playing (#41):** `GET /api/nowplaying` (`nowplaying.ts`) asks Cider first (`cider.ts`: `CIDER_LINK_URL` = Thomas's public Cider share link, one constant; `CIDER_CACHE_TTL_MS` 5 s, `CIDER_TIMEOUT_MS` 3 s, `ARTWORK_SIZE` 300): ≤1 upstream call per 5 s per Worker instance (failures included); maps title, artists, album, Apple Music links (only `music.apple.com`), artwork (only `mzstatic.com`), playing state. If Cider fails, times out, returns bad data, or says paused/stopped/offline, it falls back to ListenBrainz (user `tomouchuu`: playing-now, then last listen; 30 s cache; `listenbrainz.ts`, whose own route `GET /api/listenbrainz/latest` still works). Response `Cache-Control: public, max-age=5`; shape `{source, nowPlaying, track:{name}, artists:[{name,url?}], album:{name,url?}, artworkUrl?, ...}` (ListenBrainz data has no artwork/links). Widget `components/homepage/now-playing` polls every 10 s (`NOW_PLAYING_POLL_MS`), pauses while the tab is hidden. Cider's public API: `max-age=5`, open CORS, 120 requests/min.
- `static/.well-known/atproto-did` (Bluesky). Only photo is `thomas.jpg`.

## Scripts
`dev`, `build` (vite build), `preview` (= build + `cf previews deploy`), `preview:local` (build + `vite preview`, local workerd), `deploy` (build + `cf deploy`), `cf-typegen` (= `cf workers types`, output `.cloudflare/types`, gitignored), `check` (paraglide, sync, svelte-check --tsgo; covers `vitest-setup-client.ts`), `test` (`vitest --run`), `test:unit`.
`bun run check`: 0 errors, 2 Svelte `state_referenced_locally` warnings (`+layout.svelte:18`, `socials/index.svelte:104`). `bun run test`: 128 tests in 21 files. A stale gitignored `.svelte-kit/.svelte-check` cache can make check fail locally with errors about deleted/renamed components: delete that folder.

## CI
Single workflow `.github/workflows/ci.yml`: push and PR to main, `bun install --frozen-lockfile`, `check`, `build`, Playwright Chromium, `test`. Note commits are `[skip ci]`, so they trigger neither CI nor Workers Builds.

## Deploy (Cloudflare)
Worker `tomouchuu`, custom domain `tomo.uchuu.dev`. Workers Builds (dashboard, configured by Thomas; no one else has dashboard or API access): build `bun run build`, deploy `bun run deploy` (= `cf deploy`), preview `bun run preview` (= `cf previews deploy`). Build image Node 24.22.1 satisfies cf's engines. PR previews build and pass, and the PR comment/check now shows a preview URL (since #35 set `previewUrls: true`, which production deploys re-apply; before that the dashboard toggle was reset on each deploy). Production `cf deploy` verified on every merge since #31. `cf migrate` still refuses SvelteKit, but `cf build/deploy/dev` work directly with adapter 10 (output `.cloudflare/output/v1`). Credentials and deploys are Perlica's area; she has no Cloudflare credential, so dashboard changes are Thomas's. Rollback: revert the PR; the Worker keeps its last version if a deploy fails.
Secrets: none read by the code. The old `LASTFM_API_KEY` Worker secrets (prod + Previews base-config) are obsolete; Thomas may delete them in the dashboard. Cider (public share link), ListenBrainz and Lanyard reads need no token.

## Conventions (AGENTS.md)
Bun; strict TS; `import type`; import order external → `#lib` → relative; Svelte 5 runes; each component in its own PascalCase folder as `index.svelte`; double quotes preferred (code mixes both); `cn`/`clsx` + Tailwind/shadcn; Elysia validation + typed errors + guard env vars; named exports behind `index.ts` barrels; mock network with `vi.mock`; update docs with behaviour changes; Svelte MCP autofixer required for Svelte code (often not available in threads). No ESLint/Prettier, EditorConfig only (LF, 2 spaces).
Tests next to code: `*.svelte.spec.ts` (browser/Chromium), `*.spec.ts` (node); `requireAssertions: true`.
Commits: short imperative sentences. Autonomous PRs `[autonomous] …` from `tm/…` branches. Thomas sometimes merges PRs himself on GitHub (plain merge commit).

## Gotchas
- Eden returns `{data: null, error}` rather than throwing: check `error` first.
- `server.spec.ts` builds the `Request` before stubbing `Function` (Node 24 undici).
- A fresh `bun install` can cause one-off browser-spec failures (Vite re-optimising): rerun. Vitest may print a vite "transport was disconnected" message (or a one-off `cookie` "exports is not defined" SSR log) after the summary with exit 0.
- Kit 3 makes `event.request` read-only (Paraglide hook adjusted). package.json overrides: picomatch, vite, @types/node (^24); the `cookie` override was dropped (Kit 3 needs cookie ^2).
- `/about` is prerendered English HTML; `LocaleWatcher` sets `<html lang>` client-side after load (#40); static HTML keeps `lang="en"`.
- `src/app.css` has `@source not "../.endfield"` and `"../*.md"`, so notes commits don't change the CSS hash (#37).
- miina's Node is 24.21 (below cf's ^24.22): run cf through `bun run` scripts, or use a Node from /tmp for scratch experiments.
- Note writes: write one note at a time; parallel writes race on the commit (409).
