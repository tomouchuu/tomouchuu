# How it is built, tested, deployed (updated 10 Dec 2026 after PR #31: SvelteKit 3 + cf CLI)

## Stack
Bun 1.4.5 (`.bunfig.toml` has `[run] bun = true`, so `bun run` executes node-shebang CLIs such as `cf` under Bun), SvelteKit 3.5 / Svelte 5.60 (runes), vite-plugin-svelte 7.3, Vite 8.3.1 (pin + override kept; no recorded reason, Kit 3 only needs ^8.0.12), Vitest 5.0.3 + Playwright Chromium, Elysia 1.4.30 + Eden 1.4.9, TanStack svelte-query 6, Tailwind 4, bits-ui/shadcn-svelte, Paraglide i18n (en/ja, generated + gitignored), TypeScript 6 with `svelte-check --tsgo`, `@sveltejs/adapter-cloudflare` 10.0.0, Cloudflare `cf` CLI ^1.0.0 (devDependency). **No wrangler** in the repo any more (adapter 10 ships its own copy as a dependency).

## Layout
- `src/routes/`: `+layout`, `+page` (home: avatar, Discord status from Lanyard, location, ListenBrainz now-playing widget, socials), `about/` (bio + History timeline from `/api/personal` `work[]`), `api/[...slugs]/` (`+server.ts`, `listenbrainz.ts`, `personal.ts`, specs).
- `src/lib/` (import alias is `#lib`, not `$lib`): `components/` (about/timeline, homepage/{listenbrainz,status}, socials, toggles, shadcn `ui/`), `queries/`, `server/api.ts` (the Elysia app), `theme/` (System/Light/Dark logic + `ThemeWatcher`; inline script in `src/app.html` sets the `.dark` class before first paint). Test wrappers `src/test/*.svelte`. `docs/screenshots/` holds PR screenshots.
- Root: `cloudflare.config.ts` (Worker config for cf: name `tomouchuu`, compatibility date, `nodejs_compat`, ASSETS binding, observability, route `tomo.uchuu.dev`, previews), `vite.config.ts` (SvelteKit config folded in; no `svelte.config.js`), `project.inlang/`, `AGENTS.md`, `README.md` (GitHub profile text), `web-readme.md` (site readme, describes cf). No `wrangler.jsonc`, no CLAUDE.md.
- `/api/personal`: hardcoded profile data + Lanyard (Discord); never throws on Lanyard failure. `GET /api/listenbrainz/latest`: ListenBrainz user `tomouchuu`, playing-now with fallback to last listen, 30 s cache, typed 502 on failure, 404 when no listens. `static/.well-known/atproto-did` (Bluesky). Only photo is `thomas.jpg`.

## Scripts
`dev`, `build` (vite build), `preview` (= build + `cf previews deploy`), `preview:local` (build + `vite preview`, local workerd), `deploy` (build + `cf deploy`), `cf-typegen` (= `cf workers types`, output `.cloudflare/types`, gitignored), `check` (paraglide, sync, svelte-check --tsgo), `test` (`vitest --run`), `test:unit`.
`bun run check`: 0 errors, 2 Svelte `state_referenced_locally` warnings (`+layout.svelte`, `socials/index.svelte`); `vitest-setup-client.ts` was excluded from type checking in #31 because of a type error (fix pending in the follow-up PR). `bun run test`: 84 tests in 17 files. A stale gitignored `.svelte-kit/.svelte-check` cache can make check fail locally with errors about deleted components: delete that folder.

## CI
Single workflow `.github/workflows/ci.yml`: push and PR to main, `bun install --frozen-lockfile`, `check`, `build`, Playwright Chromium, `test`. Note commits are `[skip ci]`, so they trigger neither CI nor Workers Builds.

## Deploy (Cloudflare)
Worker `tomouchuu`, custom domain `tomo.uchuu.dev`. Workers Builds (dashboard, configured by Thomas; no one else has dashboard or API access): build `bun run build`, deploy `bun run deploy` (= `cf deploy`), preview `bun run preview` (= `cf previews deploy`, changed from `npx wrangler preview` on 10 Dec). Build image Node 24.22.1 satisfies cf's engines. PR previews build and pass but no preview URL is shown (workers.dev previews are off; the Cloudflare PR comment is often stale). First production `cf deploy` (PR #31, 10 Dec 15:24 UTC, build 87a0965e) succeeded; the live site serves the new build. `cf migrate` still refuses SvelteKit, but `cf build/deploy/dev` work directly with adapter 10 (output `.cloudflare/output/v1`). Credentials and deploys are Perlica's area; she has no Cloudflare credential, so dashboard changes are Thomas's. Rollback: revert the PR; the Worker keeps its last version if a deploy fails.
Secrets: none read by the code. The old `LASTFM_API_KEY` Worker secrets (prod + Previews base-config) are obsolete; Thomas may delete them in the dashboard. ListenBrainz and Lanyard reads need no token.

## Conventions (AGENTS.md)
Bun; strict TS; `import type`; import order external → `#lib` → relative; Svelte 5 runes; each component in its own PascalCase folder as `index.svelte`; double quotes preferred (code mixes both); `cn`/`clsx` + Tailwind/shadcn; Elysia validation + typed errors + guard env vars; named exports behind `index.ts` barrels; mock network with `vi.mock`; update docs with behaviour changes; Svelte MCP autofixer required for Svelte code (often not available in threads). No ESLint/Prettier, EditorConfig only (LF, 2 spaces).
Tests next to code: `*.svelte.spec.ts` (browser/Chromium), `*.spec.ts` (node); `requireAssertions: true`.
Commits: short imperative sentences. Autonomous PRs `[autonomous] …` from `tm/…` branches, rebase-merged.

## Gotchas
- Eden returns `{data: null, error}` rather than throwing: check `error` first.
- `server.spec.ts` builds the `Request` before stubbing `Function` (Node 24 undici).
- A fresh `bun install` can cause one-off browser-spec failures (Vite re-optimising): rerun. Vitest may print a vite "transport was disconnected" message (or a one-off `cookie` "exports is not defined" SSR log) after the summary with exit 0.
- Kit 3 makes `event.request` read-only (Paraglide hook adjusted). package.json overrides: picomatch, vite, @types/node (^24); the `cookie` override was dropped (Kit 3 needs cookie ^2).
- miina's Node is 24.21 (below cf's ^24.22): run cf through `bun run` scripts, or use a Node from /tmp for scratch experiments.
- Note writes: write one note at a time; parallel writes race on the commit (409).
