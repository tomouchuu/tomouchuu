# In progress / open (as of 2026-12-10)

Open PRs: none. Main code head = `b4f0bfb` (PR #28 merged by Thomas himself, 10 Dec 09:45 UTC, as a normal merge commit), CI and Workers Builds green, live site verified (follows system colour scheme, writes nothing to storage until the visitor clicks). miina checkout on main, clean, only the main worktree left. Open issues: #14, #24 (#27 closed).

Done 9-10 Dec: PR #25 (Lanyard hardening), PR #26 (ListenBrainz replaces Last.fm), PR #28 (System theme option; `mode-watcher` removed, replaced by `src/lib/theme` + `ThemeWatcher`, inline script in `src/app.html`). All Thomas-approved.

## Waiting on Thomas
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in Cloudflare: production (`wrangler secret delete LASTFM_API_KEY`) and the Previews base-config secret. His (or Perlica's) job; remind once, lightly, if it comes up.
- **#24 Update GitHub README and website About** [small, planning]: refresh for 26/27: AI prompting, software and models used, inspirations, current projects; less FF14, more general gaming. Blocked on what he wants to say about himself.
- **#14 Move busy-calendar's busy/free page here, archive busy-calendar** [large, planning]: bring CalDAV code (with Effect pilot + tests), Fastmail creds as Worker secrets, redirect `busy-calendar.uchuu.dev`, archive repo. Open questions: page path, whether Effect comes along, who links to the old URL. Mine when he plans it (busy-calendar's T3 project is "calendar").

## Possible small follow-ups (no issue filed; only if Thomas wants)
- `theme-color` meta still follows only the OS setting (toolbar colour can mismatch a manual theme pick); the toggle icon shows System until hydration for visitors with a saved Light/Dark.
- Dependency update PR: wrangler 4.145→4.172, vitest 5.0.3→5.1.2, playwright 1.63→1.65, vite pin 8.3.1 (8.4.2 out), svelte-check, minor tailwind/@types/bun bumps. Reasonable pick at the next nudge now that nothing is open.

## Small known cruft (mention only if relevant)
- Resume link hidden (`cv:` commented in `personal.ts`) but `static/thomas-moore-resume.pdf` still published.
- Stale reed.co.uk work entry ("moving to react") in `personal.ts`: Thomas's call.
- `tsconfig.tsbuildinfo` (405 KB) is committed.
- ListenBrainz widget dropped the old "for the Nth time" play count (no cheap equivalent).
