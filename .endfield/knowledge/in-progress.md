# In progress / open (as of 2026-12-10)

Main code head = `b4f0bfb` (PR #28 merged by Thomas, 10 Dec). Open issues: #14, #24, #29.

## Running: wrangler → `cf` CLI migration (Thomas's ask, 10 Dec)
- Thomas: "Hold that PR [#30], work with @Perlica to migrate from wrangler to the cf cli and stuff". PR #30 is ON HOLD: do NOT merge it until Thomas says (it bumps wrangler to 4.172.1 and may be superseded by the migration; revisit its contents once the plan is clear, maybe keep the non-wrangler bumps).
- Step 1 (done 10 Dec): read-only study thread `mcp:6466b32b-1b38-436d-a47c-8fc4d267b191` (what the `cf` CLI is, command mapping, config format, adapter-cloudflare dependency on wrangler, Workers Builds commands, repo touch points, plan split repo/Perlica/Thomas, risks, rollback). And message m45899 to Perlica (ops) on Thomas's behalf asking: is `cf` installed/authenticated on miina, which CF token + scopes, how Workers Builds are set up and whether she/Thomas can change the dashboard commands, her knowledge of the CLI, and whether she can delete the obsolete `LASTFM_API_KEY` secrets (prod + Previews base-config) with Thomas's OK.
- Next: read the study + Perlica's answer, then (a) launch one worktree thread for the repo changes in one PR (package.json scripts `deploy`/`preview`/`preview:local`/`cf-typegen`, `web-readme.md`, `AGENTS.md` if needed, CI if it uses wrangler, config if the format changes), NOT merged, nothing must deploy until Thomas merges; (b) hand Perlica/Thomas the credential and dashboard steps (Workers Builds build/deploy/preview commands) with exact wording and timing so the dashboard commands change right as the PR merges; (c) mention any open question for Thomas via Main. Division of labour: repo = me, machines/credentials/Cloudflare account/dashboard = Perlica.
- Site is live at tomo.uchuu.dev: no deploy-affecting change merges without Thomas's go and a post-merge verification thread.

## Awaiting Thomas's go
- **PR #30 "Update outdated dependencies"** (closes #29) — ON HOLD per Thomas, see above. https://github.com/tomouchuu/tomouchuu/pull/30, branch `tm/update-outdated-deps-29`, thread `mcp:7253e1f6-f023-45dc-9f24-f376333de1cc`, worktree `/home/thomas/.t3/worktrees/personal/tm-4eb93404-347633b6fc3ece77`. CI and Workers Builds passed. Bumps: svelte-check 4.7.9, tailwindcss + @tailwindcss/vite 4.3.5, @types/bun 1.4.5, vite-plugin-devtools-json 1.1.2, vitest + @vitest/browser(-playwright) 5.1.2, playwright 1.65.2, wrangler 4.172.1. Vite stays pinned at 8.3.1 (no recorded reason; pin dates from commit e678ff9), `@types/node` ^24, no majors.
- After it is eventually merged: root verification thread, update `how-it-is-built` versions.

## Waiting on Thomas
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in Cloudflare (prod + Previews base-config). Perlica may be able to; asked her.
- **#24 Update GitHub README and website About** [small, planning]: needs facts from him (I'd be inventing claims).
- **#14 Move busy-calendar's busy/free page here, archive busy-calendar** [large, planning]: open questions: page path, whether Effect comes along, who links to the old URL. Mine when he plans it.

## Possible small follow-ups (only if Thomas wants)
- `theme-color` meta still follows only the OS setting; toggle icon shows System until hydration for visitors with a saved Light/Dark.
- Vite 8.3.1 → 8.4.x if the pin turns out to be unneeded.

## Small known cruft (mention only if relevant)
- Resume link hidden (`cv:` commented in `personal.ts`) but `static/thomas-moore-resume.pdf` still published.
- Stale reed.co.uk work entry in `personal.ts`: Thomas's call.
- `tsconfig.tsbuildinfo` (405 KB) is committed.
- ListenBrainz widget dropped the old "for the Nth time" play count.
