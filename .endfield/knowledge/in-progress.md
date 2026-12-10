# In progress / open (as of 2026-12-10)

Main code head = `b4f0bfb` (PR #28 merged by Thomas, 10 Dec). Open issues: #14, #24, #29.

## Awaiting Thomas's go
- **PR #30 "Update outdated dependencies"** (closes #29, my own idea), https://github.com/tomouchuu/tomouchuu/pull/30, branch `tm/update-outdated-deps-29`, thread `mcp:7253e1f6-f023-45dc-9f24-f376333de1cc`, worktree `/home/thomas/.t3/worktrees/personal/tm-4eb93404-347633b6fc3ece77`. CI (Playwright 1.65.2) and Workers Builds passed; up to date with main, merges cleanly. NOT merged (maintenance PR, wait for "merge it" like #23). Bumps: svelte-check 4.7.9, tailwindcss + @tailwindcss/vite 4.3.5, @types/bun 1.4.5, vite-plugin-devtools-json 1.1.2, vitest + @vitest/browser(-playwright) 5.1.2, playwright 1.65.2, wrangler 4.172.1. Left out: Vite stays pinned at 8.3.1 (nobody recorded why; pin + override date from the Cloudflare migration commit e678ff9; moving to 8.4.2 is a small follow-up if Thomas knows the pin isn't needed), `@types/node` ^24 kept, no majors (TypeScript 7, tailwind-variants 4, adapter-cloudflare 10). `cf-typegen` output isn't committed. A one-off SSR "exports is not defined" (cookie) log appeared once on a test run, exit 0, not reproduced in 5 reruns (same family as the known teardown flake).
- After merge: pr_merge (rebase), root verification thread (CI, deploy, live `/`, `/api/personal`, `/api/listenbrainz/latest`, remove worktree + local branch, pull main), update `how-it-is-built` versions (wrangler 4.172, vitest 5.1.2, playwright 1.65, svelte-check, tailwind) and this note.

## Waiting on Thomas
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in Cloudflare: production (`wrangler secret delete LASTFM_API_KEY`) and the Previews base-config secret. His (or Perlica's) job; remind once, lightly, if it comes up.
- **#24 Update GitHub README and website About** [small, planning]: refresh for 26/27: AI prompting, software and models used, inspirations, current projects; less FF14, more general gaming. Skipped at nudges: it's about him and I'd be inventing claims; needs facts from him.
- **#14 Move busy-calendar's busy/free page here, archive busy-calendar** [large, planning]: bring CalDAV code (with Effect pilot + tests), Fastmail creds as Worker secrets, redirect `busy-calendar.uchuu.dev`, archive repo. Open questions: page path, whether Effect comes along, who links to the old URL. Mine when he plans it (busy-calendar's T3 project is "calendar").

## Possible small follow-ups (no issue filed; only if Thomas wants)
- `theme-color` meta still follows only the OS setting (toolbar colour can mismatch a manual theme pick); the toggle icon shows System until hydration for visitors with a saved Light/Dark.
- Vite 8.3.1 → 8.4.x if the pin turns out to be unneeded.

## Small known cruft (mention only if relevant)
- Resume link hidden (`cv:` commented in `personal.ts`) but `static/thomas-moore-resume.pdf` still published.
- Stale reed.co.uk work entry ("moving to react") in `personal.ts`: Thomas's call.
- `tsconfig.tsbuildinfo` (405 KB) is committed.
- ListenBrainz widget dropped the old "for the Nth time" play count (no cheap equivalent).
