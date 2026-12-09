# How it is built, tested, deployed (surveyed 9 Dec 2026)

## Stack
Bun 1.4.5, SvelteKit 2.70 / Svelte 5.57 (runes), Vite 8.3.1 (pinned+overridden), Vitest 5.0.3 + Playwright Chromium, Elysia 1.4.30 + Eden 1.4.9 (briefly 2.0 beta in #11, now back on 1.4.x though titles say "Elysia 2"), TanStack svelte-query 6, Tailwind 4, bits-ui/shadcn-svelte, Paraglide i18n (en/ja, generated + gitignored), TypeScript 6 with `svelte-check --tsgo`, adapter-cloudflare 7.2.9, wrangler 4.145.

## Layout
- `src/routes/`: `+layout`, `+page` (home: avatar, Discord status from Lanyard, location, socials), `about/` (bio + History timeline from `/api/personal` `work[]`), `api/[...slugs]/` (`+server.ts`, `lastfm.ts`, `personal.ts`, specs).
- `src/lib/`: `components/` (about/timeline, homepage/{last-fm,status}, socials, toggles, shadcn `ui/`), `queries/` (`personal.ts`, `last-fm.ts`), `server/api.ts` (the Elysia app). Test wrappers `src/test/*.svelte`.
- Root: `wrangler.jsonc`, `svelte.config.js`, `vite.config.ts`, `project.inlang/`, `.dev.vars.example`, `AGENTS.md`, `README.md` (GitHub profile text), `web-readme.md` (site readme). No CLAUDE.md, no `docs/` on main.
- `/api/personal` is hardcoded profile data + Lanyard (Discord). Last.fm user TminatorT. `static/.well-known/atproto-did` (Bluesky). Only photo is `thomas.jpg`.

## Scripts
`dev`, `build` (vite build), `preview` (= build + `npx wrangler preview`), `preview:local` (build + wrangler dev), `deploy` (build + `wrangler deploy`), `check` (paraglide, sync, svelte-check --tsgo), `test` (`vitest --run`), `test:unit`, `cf-typegen`.
`bun run check`: 0 errors, 2 Svelte `state_referenced_locally` warnings (`+layout.svelte`, `socials/index.svelte`).

## CI
Single workflow `.github/workflows/ci.yml`: push and PR to main, ubuntu-latest, `bun install --frozen-lockfile`, `check`, `build`, Playwright Chromium, `test`. Last 8 runs green. (The earlier `test.yml` is gone.)

## Deploy (Cloudflare)
Worker `tomouchuu`, entry `.svelte-kit/cloudflare/_worker.js`, ASSETS binding, `nodejs_compat`, observability, custom domain `tomo.uchuu.dev`. Top-level `previews` block for Worker Previews (they don't inherit prod settings; no `env.preview`). Workers Builds is connected in the dashboard (manual): build `bun run build`, deploy `bun run deploy`, preview `npx wrangler preview`. Deploys and credentials are Perlica's; I only describe them.
Secret `LASTFM_API_KEY`: `wrangler secret put` (prod), `npx wrangler preview base-config secret put` (previews), `.dev.vars` locally. Lanyard needs none. #22 will remove this secret.

## Conventions (AGENTS.md)
Bun; strict TS; `import type`; import order external → `$lib` → relative; Svelte 5 runes; each component in its own PascalCase folder as `index.svelte`; double quotes preferred (code mixes both); `cn`/`clsx` + Tailwind/shadcn; Elysia validation + typed errors + guard env vars; named exports behind `index.ts` barrels; mock network with `vi.mock`; update docs with behaviour changes; Svelte MCP autofixer required for Svelte code. No ESLint/Prettier, EditorConfig only (LF, 2 spaces).
Tests next to code: `*.svelte.spec.ts` (browser/Chromium), `*.spec.ts` (node); `requireAssertions: true`.
Commits: short imperative sentences. Autonomous PRs `[autonomous] …` from `tm/…` branches, rebase-merged.

## Gotchas
- Eden returns `{data: null, error}` rather than throwing: check `error` first.
- `server.spec.ts` builds the `Request` before stubbing `Function` (Node 24 undici).
- A fresh `bun install` can cause one-off browser-spec failures (Vite re-optimising): rerun.
- package.json overrides: cookie, picomatch, vite, @types/node (^24).
- Note writes: write one note at a time; parallel writes race on the commit (409).
