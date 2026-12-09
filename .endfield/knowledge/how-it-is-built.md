# How it is built, tested, deployed (surveyed 9 Dec 2026, updated after PR #26)

## Stack
Bun 1.4.5, SvelteKit 2.70 / Svelte 5.57 (runes), Vite 8.3.1 (pinned+overridden), Vitest 5.0.3 + Playwright Chromium, Elysia 1.4.30 + Eden 1.4.9 (briefly 2.0 beta in #11, now back on 1.4.x though titles say "Elysia 2"), TanStack svelte-query 6, Tailwind 4, bits-ui/shadcn-svelte, Paraglide i18n (en/ja, generated + gitignored), TypeScript 6 with `svelte-check --tsgo`, adapter-cloudflare 7.2.9, wrangler 4.145.

## Layout
- `src/routes/`: `+layout`, `+page` (home: avatar, Discord status from Lanyard, location, ListenBrainz now-playing widget, socials), `about/` (bio + History timeline from `/api/personal` `work[]`), `api/[...slugs]/` (`+server.ts`, `listenbrainz.ts`, `personal.ts`, specs).
- `src/lib/`: `components/` (about/timeline, homepage/{listenbrainz,status}, socials, toggles, shadcn `ui/`), `queries/` (`personal.ts`, ListenBrainz query), `server/api.ts` (the Elysia app). Test wrappers `src/test/*.svelte`. `docs/screenshots/` holds the widget screenshots from PR #26.
- Root: `wrangler.jsonc`, `svelte.config.js`, `vite.config.ts`, `project.inlang/`, `AGENTS.md`, `README.md` (GitHub profile text), `web-readme.md` (site readme). No CLAUDE.md. `.dev.vars.example` was removed (it only held the Last.fm key).
- `/api/personal`: hardcoded profile data + Lanyard (Discord); never throws on Lanyard failure (`fetchDiscordPresence()`). `GET /api/listenbrainz/latest`: ListenBrainz user `tomouchuu`, playing-now with fallback to last listen, 30 s cache, typed 502 on failure, 404 when no listens. `static/.well-known/atproto-did` (Bluesky). Only photo is `thomas.jpg`.

## Scripts
`dev`, `build` (vite build), `preview` (= build + `npx wrangler preview`), `preview:local` (build + wrangler dev), `deploy` (build + `wrangler deploy`), `check` (paraglide, sync, svelte-check --tsgo), `test` (`vitest --run`), `test:unit`, `cf-typegen`.
`bun run check`: 0 errors, 2 Svelte `state_referenced_locally` warnings (`+layout.svelte`, `socials/index.svelte`). `bun run test`: 72 tests in 15 files after PR #26.

## CI
Single workflow `.github/workflows/ci.yml`: push and PR to main, ubuntu-latest, `bun install --frozen-lockfile`, `check`, `build`, Playwright Chromium, `test`. Note commits are `[skip ci]`, so they trigger neither CI nor Workers Builds.

## Deploy (Cloudflare)
Worker `tomouchuu`, entry `.svelte-kit/cloudflare/_worker.js`, ASSETS binding, `nodejs_compat`, observability, custom domain `tomo.uchuu.dev`. Top-level `previews` block for Worker Previews (they don't inherit prod settings; no `env.preview`). Workers Builds is connected in the dashboard (manual): build `bun run build`, deploy `bun run deploy`, preview `npx wrangler preview`; no preview URL is shown on PRs (workers.dev previews are off). Deploys and credentials are Perlica's; I only describe them.
Secrets: none read by the code now. The old `LASTFM_API_KEY` Worker secrets (prod + Previews base-config) are obsolete and are Thomas's to delete. ListenBrainz and Lanyard reads need no token.

## Conventions (AGENTS.md)
Bun; strict TS; `import type`; import order external → `$lib` → relative; Svelte 5 runes; each component in its own PascalCase folder as `index.svelte`; double quotes preferred (code mixes both); `cn`/`clsx` + Tailwind/shadcn; Elysia validation + typed errors + guard env vars; named exports behind `index.ts` barrels; mock network with `vi.mock`; update docs with behaviour changes; Svelte MCP autofixer required for Svelte code (often not available in threads). No ESLint/Prettier, EditorConfig only (LF, 2 spaces).
Tests next to code: `*.svelte.spec.ts` (browser/Chromium), `*.spec.ts` (node); `requireAssertions: true`.
Commits: short imperative sentences. Autonomous PRs `[autonomous] …` from `tm/…` branches, rebase-merged.

## Gotchas
- Eden returns `{data: null, error}` rather than throwing: check `error` first.
- `server.spec.ts` builds the `Request` before stubbing `Function` (Node 24 undici).
- A fresh `bun install` can cause one-off browser-spec failures (Vite re-optimising): rerun. Vitest may print a vite "transport was disconnected" message after the summary with exit 0 (also on plain main).
- package.json overrides: cookie, picomatch, vite, @types/node (^24).
- Note writes: write one note at a time; parallel writes race on the commit (409).
