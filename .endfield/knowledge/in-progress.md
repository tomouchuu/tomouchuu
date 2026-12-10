# In progress / open (as of 2026-12-10)

Main code head = `b4f0bfb` (PR #28 merged by Thomas, 10 Dec). Open issues: #14, #24, #29. Open PRs: #30 (on hold, to be closed after #31), #31 (cf migration, marked ready for Thomas's "merge it").

## Running: wrangler → `cf` CLI migration — Thomas chose option (b) ("Go B", 10 Dec)
Background: `cf` = npm `cf` 1.0.0 (GA 8 Dec 2026, github.com/cloudflare/cf, docs developers.cloudflare.com/cf/; Node ^22.23/^24.22/^26.12; reads `cloudflare.config.ts`). `cf migrate` still refuses SvelteKit but `cf build/deploy/dev` work directly on Kit 3 + adapter 10 (miina's Node 24.21 works via Bun because `.bunfig.toml` has `[run] bun = true`). Perlica (ops) has no `cf`, no working wrangler login, no API token: dashboard changes are Thomas's. Worker name stays `tomouchuu`. Reminder issue uchuudev/issues#5.

**PR #31 "Upgrade to SvelteKit 3 and adapter-cloudflare 10" + cf migration** (https://github.com/tomouchuu/tomouchuu/pull/31, branch `tm/upgrade-sveltekit-3-adapter-cloudflare-10`, head 22afc6a, thread `mcp:c116184d-e3b6-4d70-8678-6d7a2618da53`, worktree `/home/thomas/.t3/worktrees/personal/tm-4a039685-74261f68f472a737`):
- a722ba0: Kit 3.5.2, adapter 10.0.0, svelte 5.60.2, vite-plugin-svelte 7.3.3, `svelte.config.js` folded into `vite.config.ts`, `$lib` → `#lib` (41 files), `$app/environment` → `$app/env`, Paraglide hook change, cookie override removed, `cloudflare.config.ts`. Left: `components.json` still `$lib`; `vitest-setup-client.ts` type error excluded from check.
- 3a6be52: scripts `deploy` = `cf deploy`, `preview` = `cf previews deploy`, `preview:local` = `bun run build && vite preview`, `cf-typegen` = `cf workers types`; adds `cf` ^1.0.0; removes `wrangler` and `@cloudflare/config`; deletes `wrangler.jsonc`; updates `web-readme.md`.
- 22afc6a: empty commit re-triggering checks after Thomas changed the dashboard Preview command to `bun run preview` (10 Dec). **CI passed and Workers Builds passed** (preview build 25c3df1d, first real `cf previews deploy` with the Workers Builds token, no repo change needed). The Cloudflare PR bot comment is stale (still shows the earlier failed 3a6be52 row, no preview URL: workers.dev previews are off).
- Still unproven: the first production `cf deploy` (via `bun run deploy`) on merge to main, including whether it asks for `--force` over the wrangler-created Worker. If it fails the live site stays on its last version.
- Asked the thread (10 Dec) to mark #31 ready for review and update its description.

**Next steps:**
1. Thomas says "merge it" (tell him via my answer; Main relays if needed). Then pr_merge (rebase) #31 once all checks green.
2. Root verification thread: CI, Workers Builds production deploy (check it passed on the merge commit), live `/`, `/about`, `/api/personal`, `/api/listenbrainz/latest`, theme toggle still works; remove worktree `tm-4a039685-74261f68f472a737` + local branch; pull main. If the first `cf deploy` fails: investigate (e.g. `--force` conflict), fix in a follow-up commit or revert; site stays on last version.
3. After merge: close PR #30 (wrangler removed; redo remaining dep bumps (svelte-check, tailwind, @types/bun, vite-plugin-devtools-json, vitest, playwright) on top as a fresh small PR; issue #29 stays open until then); tell Perlica the deploy path is now `cf deploy`; update `how-it-is-built` (Kit 3, adapter 10, cf, `#lib`, scripts, no `wrangler.jsonc`, `cloudflare.config.ts`, Workers Builds commands: build `bun run build`, deploy `bun run deploy`, preview `bun run preview`), overview, this note, AGENTS.md if it mentions `$lib`/wrangler (check); small follow-ups: `components.json` `$lib` → `#lib`, `vitest-setup-client.ts` type error.

## Awaiting Thomas's go
- **PR #31** (above).
- **PR #30 "Update outdated dependencies"** (closes #29) — ON HOLD per Thomas; to be closed after #31 merges. https://github.com/tomouchuu/tomouchuu/pull/30, branch `tm/update-outdated-deps-29`, worktree `/home/thomas/.t3/worktrees/personal/tm-4eb93404-347633b6fc3ece77`.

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
