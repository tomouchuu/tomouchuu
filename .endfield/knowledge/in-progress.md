# In progress / open (as of 2026-12-10)

Main code head = `b4f0bfb` (PR #28 merged by Thomas, 10 Dec). Open issues: #14, #24, #29. Open PRs: #30 (on hold), #31 (draft, cf migration).

## Running: wrangler → `cf` CLI migration (Thomas's ask, 10 Dec: "Hold that PR [#30], work with @Perlica to migrate from wrangler to the cf cli and stuff")
Background: `cf` = npm `cf` 1.0.0 (GA 8 Dec 2026, github.com/cloudflare/cf, docs developers.cloudflare.com/cf/; Node ^22.23/^24.22/^26.12; reads `cloudflare.config.ts`). `cf migrate` still refuses SvelteKit but `cf build/deploy/dev` work directly on Kit 3 + adapter 10 (tested locally with Node 24.24 from /tmp; miina's Node 24.21 works via Bun because `.bunfig.toml` has `[run] bun = true`).
Perlica (ops): no `cf`, wrangler OAuth expired, no Cloudflare API token anywhere; Thomas must change Workers Builds commands in the dashboard (Workers & Pages → tomouchuu → Settings → Builds) or create an account-scoped token (Workers Scripts edit + Workers Builds read). Worker name stays `tomouchuu`. She's holding until I send exact commands + timing. Reminder issue uchuudev/issues#5.

**Draft PR #31 "Upgrade to SvelteKit 3 and adapter-cloudflare 10" + cf migration** (https://github.com/tomouchuu/tomouchuu/pull/31, branch `tm/upgrade-sveltekit-3-adapter-cloudflare-10`, head 3a6be52, thread `mcp:c116184d-e3b6-4d70-8678-6d7a2618da53`, worktree `/home/thomas/.t3/worktrees/personal/tm-4a039685-74261f68f472a737`):
- a722ba0: Kit 3.5.2, adapter 10.0.0, svelte 5.60.2, vite-plugin-svelte 7.3.3, `svelte.config.js` folded into `vite.config.ts`, `$lib` → `#lib` (41 files), `$app/environment` → `$app/env`, Paraglide hook change, cookie override removed, `cloudflare.config.ts`. Left: `components.json` still `$lib`; `vitest-setup-client.ts` type error excluded from check.
- 3a6be52: scripts `deploy` = `cf deploy`, `preview` = `cf previews deploy`, `preview:local` = `bun run build && vite preview`, `cf-typegen` = `cf workers types`; adds `cf` ^1.0.0; removes `wrangler` (adapter 10 depends on its own copy) and `@cloudflare/config`; deletes `wrangler.jsonc`; updates `web-readme.md`. Local: 0 type errors, 84/84 tests, build, `bun run deploy --dry-run` OK, dev routes 200, `cf workers types` OK; cf deploy dry-run 33 files 1698 KiB (main with wrangler: 32 files 1883 KiB), name/date/domain/observability/ASSETS in generated config. Untested: a real `cf deploy`/`cf previews deploy` with the Workers Builds token; whether the first cf deploy over a wrangler-managed Worker asks for `--force` ("conflicting remote Worker changes").
- Workers Builds status: ci passed; Workers Builds fails on #31 until the dashboard preview command is changed (wrangler refuses cf's output).
- Dashboard commands (Thomas/Perlica): build `bun run build` (unchanged), deploy `bun run deploy` (unchanged, now runs `cf deploy`), preview `npx wrangler preview` → `bun run preview`. Build image Node 24.22.1 meets cf's minimum (pin with `NODE_VERSION`/`.node-version` if needed). KEY SEQUENCING IDEA: `bun run preview` works on both old main (wrangler preview) and the new branch (cf previews deploy), so Thomas can change the preview command BEFORE merging, which also lets #31's own preview build test `cf previews deploy` with the real token; then merge; deploy command needs no change.
- Recommendation: (b) full cf migration via #31. Fallback (a): Kit 3 + adapter 9.1 + wrangler (works with wrangler deploys; drop `main` from wrangler.jsonc).
- Risks: production deploys on merge to main (Workers Builds); if `cf deploy` fails the live site stays on the last version; rollback = revert PR (+ dashboard preview command stays `bun run preview`, harmless). PR #30 (wrangler 4.172.1 bumps) conflicts with #31 in package.json/bun.lock: after #31 merges, close #30 and file/redo the dependency bumps (wrangler gone) on top.
- Decision pending from Thomas (via my answer): OK to take (b), change the dashboard preview command to `bun run preview` (his clicks, or a token for Perlica), then I mark #31 ready, he says "merge it", I merge, run the verification thread (CI, Workers Builds deploy, live `/`, `/about`, `/api/*`, cleanup), update notes and README bits. If he'd rather wait: option (a) PR.

## Awaiting Thomas's go
- **PR #30 "Update outdated dependencies"** (closes #29) — ON HOLD per Thomas. https://github.com/tomouchuu/tomouchuu/pull/30, branch `tm/update-outdated-deps-29`, thread `mcp:7253e1f6-f023-45dc-9f24-f376333de1cc`, worktree `/home/thomas/.t3/worktrees/personal/tm-4eb93404-347633b6fc3ece77`. CI and Workers Builds passed. Bumps: svelte-check 4.7.9, tailwindcss + @tailwindcss/vite 4.3.5, @types/bun 1.4.5, vite-plugin-devtools-json 1.1.2, vitest + @vitest/browser(-playwright) 5.1.2, playwright 1.65.2, wrangler 4.172.1. Vite pinned 8.3.1, `@types/node` ^24, no majors. Superseded in part by #31 (wrangler removed).

## Waiting on Thomas
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in the Cloudflare dashboard (prod + Previews base-config): tidying only.
- **#24 Update GitHub README and website About** [small, planning]: needs facts from him.
- **#14 Move busy-calendar's busy/free page here, archive busy-calendar** [large, planning]: open questions: page path, whether Effect comes along, who links to the old URL.

## Possible small follow-ups (only if Thomas wants)
- `theme-color` meta still follows only the OS setting; toggle icon shows System until hydration for visitors with a saved Light/Dark.

## Small known cruft (mention only if relevant)
- Resume link hidden (`cv:` commented in `personal.ts`) but `static/thomas-moore-resume.pdf` still published.
- Stale reed.co.uk work entry in `personal.ts`: Thomas's call.
- `tsconfig.tsbuildinfo` (405 KB) is committed.
- ListenBrainz widget dropped the old "for the Nth time" play count.
