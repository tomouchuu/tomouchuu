# In progress / open (as of 2026-12-10)

Main code head = `b4f0bfb` (PR #28 merged by Thomas, 10 Dec). Open issues: #14, #24, #29. Open PRs: #30 (on hold), #31 (draft, cf migration).

## Running: wrangler → `cf` CLI migration — Thomas chose option (b) ("Go B", 10 Dec)
Background: `cf` = npm `cf` 1.0.0 (GA 8 Dec 2026, github.com/cloudflare/cf, docs developers.cloudflare.com/cf/; Node ^22.23/^24.22/^26.12; reads `cloudflare.config.ts`). `cf migrate` still refuses SvelteKit but `cf build/deploy/dev` work directly on Kit 3 + adapter 10 (tested locally; miina's Node 24.21 works via Bun because `.bunfig.toml` has `[run] bun = true`). Perlica (ops) has no `cf`, no working wrangler login, no API token: dashboard changes are Thomas's. Worker name stays `tomouchuu`. Reminder issue uchuudev/issues#5.

**Draft PR #31 "Upgrade to SvelteKit 3 and adapter-cloudflare 10" + cf migration** (https://github.com/tomouchuu/tomouchuu/pull/31, branch `tm/upgrade-sveltekit-3-adapter-cloudflare-10`, head 3a6be52, thread `mcp:c116184d-e3b6-4d70-8678-6d7a2618da53`, worktree `/home/thomas/.t3/worktrees/personal/tm-4a039685-74261f68f472a737`):
- a722ba0: Kit 3.5.2, adapter 10.0.0, svelte 5.60.2, vite-plugin-svelte 7.3.3, `svelte.config.js` folded into `vite.config.ts`, `$lib` → `#lib` (41 files), `$app/environment` → `$app/env`, Paraglide hook change, cookie override removed, `cloudflare.config.ts`. Left: `components.json` still `$lib`; `vitest-setup-client.ts` type error excluded from check.
- 3a6be52: scripts `deploy` = `cf deploy`, `preview` = `cf previews deploy`, `preview:local` = `bun run build && vite preview`, `cf-typegen` = `cf workers types`; adds `cf` ^1.0.0; removes `wrangler` and `@cloudflare/config`; deletes `wrangler.jsonc`; updates `web-readme.md`. Local checks all OK (84 tests, build, `bun run deploy --dry-run`, dev routes 200). Untested: a real `cf deploy`/`cf previews deploy` with the Workers Builds token; whether the first cf deploy over a wrangler-managed Worker asks for `--force`.
- Workers Builds fails on #31 until the dashboard preview command is changed.

**Sequence agreed (10 Dec):**
1. Thomas changes the dashboard Preview command `npx wrangler preview` → `bun run preview` (Workers & Pages → tomouchuu → Settings → Builds). Build `bun run build` and Deploy `bun run deploy` unchanged. Told Perlica (m46212) so she can remind him. WAITING: confirmation from Thomas that it's done.
2. Re-trigger #31's checks (push an empty commit via the #31 thread, or dashboard retry), confirm Workers Builds now passes (this tests `cf previews deploy` with the real token). If it fails, read the failure with Thomas/Perlica; fallback option (a): Kit 3 + adapter 9.1 + wrangler.
3. Mark #31 ready for review; Thomas says "merge it"; I merge (pr_merge, rebase); production deploys via Workers Builds `bun run deploy` = `cf deploy`.
4. Root verification thread: CI, Workers Builds deploy, live `/`, `/about`, `/api/personal`, `/api/listenbrainz/latest`, theme toggle script present; remove worktree `tm-4a039685-74261f68f472a737` + local branch; pull main. If the first `cf deploy` fails (e.g. `--force` conflict), the live site stays on the last version: fix in a follow-up commit (`cf deploy --force` in script only if appropriate) or revert.
5. After merge: close PR #30 (wrangler removed; redo remaining dep bumps on top as a fresh small PR, issue #29 stays open until then); tell Perlica the deploy path is now `cf deploy`; update `how-it-is-built` (Kit 3, adapter 10, cf, `#lib`, scripts, no wrangler.jsonc, `cloudflare.config.ts`, Workers Builds commands), overview, and this note; `components.json` `$lib` → `#lib` fix as a small follow-up; the `vitest-setup-client.ts` type error.

## Awaiting Thomas's go
- **PR #30 "Update outdated dependencies"** (closes #29) — ON HOLD per Thomas; will be closed/redone after #31 (wrangler removed). https://github.com/tomouchuu/tomouchuu/pull/30, branch `tm/update-outdated-deps-29`, worktree `/home/thomas/.t3/worktrees/personal/tm-4eb93404-347633b6fc3ece77`.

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
