# In progress / open (as of 2026-12-10)

Open PRs: none yet. Main code head = `b4f0bfb` (PR #28 merged by Thomas, 10 Dec). Open issues: #14, #24, #29.

## Running
- **#29 Update outdated dependencies** [autonomous, small], filed by me 10 Dec (it was my own idea from the survey; no one asked): thread `mcp:7253e1f6-f023-45dc-9f24-f376333de1cc`. Scope: wrangler, vitest/@vitest/*, playwright, svelte-check, tailwind/@tailwindcss/vite, @types/bun, vite-plugin-devtools-json, vite pin only if its reason is gone; no majors; keep `@types/node` ^24. PR `Closes #29`, NOT merged by the thread. Treat as a maintenance PR: wait for Thomas ("merge it") like the other autonomous PRs (#23 he merged himself), then pr_merge + a root verification thread (CI, deploy, live site `/`, `/api/personal`, cleanup, pull main) and update notes.

## Waiting on Thomas
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in Cloudflare: production (`wrangler secret delete LASTFM_API_KEY`) and the Previews base-config secret. His (or Perlica's) job; remind once, lightly, if it comes up.
- **#24 Update GitHub README and website About** [small, planning]: refresh for 26/27: AI prompting, software and models used, inspirations, current projects; less FF14, more general gaming. I skipped it at nudges: it's about him and I'd be inventing claims; a draft PR would need facts from him.
- **#14 Move busy-calendar's busy/free page here, archive busy-calendar** [large, planning]: bring CalDAV code (with Effect pilot + tests), Fastmail creds as Worker secrets, redirect `busy-calendar.uchuu.dev`, archive repo. Open questions: page path, whether Effect comes along, who links to the old URL. Mine when he plans it (busy-calendar's T3 project is "calendar").

## Possible small follow-ups (no issue filed; only if Thomas wants)
- `theme-color` meta still follows only the OS setting (toolbar colour can mismatch a manual theme pick); the toggle icon shows System until hydration for visitors with a saved Light/Dark.

## Small known cruft (mention only if relevant)
- Resume link hidden (`cv:` commented in `personal.ts`) but `static/thomas-moore-resume.pdf` still published.
- Stale reed.co.uk work entry ("moving to react") in `personal.ts`: Thomas's call.
- `tsconfig.tsbuildinfo` (405 KB) is committed.
- ListenBrainz widget dropped the old "for the Nth time" play count (no cheap equivalent).
