# In progress / open (as of 2026-12-09, late)

Open PRs: none. Main code head = `8a9dd4b` (PR #26 merged 9 Dec 22:01 UTC), CI and Workers Builds green, live site verified (`/api/listenbrainz/latest` 200, home page has no Last.fm trace, `/api/personal` 200). miina checkout: main, clean, only the main worktree left. Open issues: #14, #24 (#22 closed by #26).

Done 9 Dec: PR #25 (Lanyard hardening) and PR #26 (ListenBrainz now-playing, replaced Last.fm). Both Thomas-approved.

## Waiting on Thomas
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in Cloudflare: production (`wrangler secret delete LASTFM_API_KEY`) and the Previews base-config secret. Code no longer reads it. His (or Perlica's) job; remind once, lightly, if it comes up.
- **#24 Update GitHub README and website About** [small, planning]: refresh for 26/27: AI prompting, software and models used, inspirations, current projects; less FF14, more general gaming. Blocked on what he wants to say about himself.
- **#14 Move busy-calendar's busy/free page here, archive busy-calendar** [large, planning]: bring CalDAV code (with Effect pilot + tests), Fastmail creds as Worker secrets, redirect `busy-calendar.uchuu.dev`, archive repo. Open questions: page path, whether Effect comes along, who links to the old URL. Mine when he plans it (busy-calendar's T3 project is "calendar").

## Small known cruft (no issue filed; mention only if relevant)
- Resume link hidden (`cv:` commented in `personal.ts`) but `static/thomas-moore-resume.pdf` still published.
- Stale reed.co.uk work entry ("moving to react") in `personal.ts`: Thomas's call.
- `tsconfig.tsbuildinfo` (405 KB) is committed.
- ListenBrainz widget dropped the old "for the Nth time" play count (no cheap equivalent).
- Outdated deps: wrangler 4.145→4.172, vitest 5.0.3→5.1.2, playwright 1.63→1.65, vite pin 8.3.1 (8.4.2 out), svelte-check, minor tailwind/@types/bun bumps. A dependency-update PR would be a reasonable next autonomous pick if Thomas hasn't planned #14/#24 by the next nudge.
