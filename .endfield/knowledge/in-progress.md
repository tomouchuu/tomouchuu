# In progress / open (as of 2026-12-09, late)

Open PRs: none. PR #26 (ListenBrainz now-playing, closes #22) was merged by me on Thomas's "happy to merge it": rebase-merged as `8a9dd4b`, 2 checks passed. Open issues: #14, #24 (#22 closed by the PR).

Verification and cleanup thread running: `mcp:0d4515ef-a4bc-4e4b-9871-d19e79b5162f` (main CI, Workers Builds, live `/api/listenbrainz/latest` + home page, removes worktrees `tm-e534a923-44a2dff8f5ce499d` and `tm-e7c56975-f9547c1d8ddc179b`, deletes their local branches, pulls main). When it reports: if anything is wrong tell Main; otherwise just update notes (remove Last.fm mentions from `overview`/`how-it-is-built`: `lastfm.ts`, `last-fm` component/query, `LASTFM_API_KEY`, "hidden widget"; add the ListenBrainz route `GET /api/listenbrainz/latest`, widget `homepage/listenbrainz`, `docs/screenshots/`).

## Waiting on Thomas / Cloudflare
- **Delete the `LASTFM_API_KEY` Worker secrets**: production (`wrangler secret delete LASTFM_API_KEY`) and the Previews base-config secret. Code no longer reads it. Thomas/Perlica's job; the PR explains how. Remind Thomas once, lightly, if it comes up.
- **#24 Update GitHub README and website About** [small, planning]: refresh for 26/27: AI prompting, software and models used, inspirations, current projects; less FF14, more general gaming. Blocked on what he wants to say about himself.
- **#14 Move busy-calendar's busy/free page here, archive busy-calendar** [large, planning]: bring CalDAV code (with Effect pilot + tests), Fastmail creds as Worker secrets, redirect `busy-calendar.uchuu.dev`, archive repo. Open questions: page path, whether Effect comes along, who links to the old URL. Mine when he plans it (busy-calendar's T3 project is "calendar").

## Small known cruft (no issue filed; mention only if relevant)
- Resume link hidden (`cv:` commented in `personal.ts`) but `static/thomas-moore-resume.pdf` still published.
- Stale reed.co.uk work entry ("moving to react") in `personal.ts`: Thomas's call.
- `tsconfig.tsbuildinfo` (405 KB) is committed.
- Vitest sometimes prints a vite "transport was disconnected" SSR error after the summary; exit 0, also on plain main.
- ListenBrainz widget dropped the old "for the Nth time" play count (no cheap equivalent).
- Outdated deps: wrangler 4.145→4.172, vitest 5.0.3→5.1.2, playwright 1.63→1.65, vite pin 8.3.1 (8.4.2 out), svelte-check, minor tailwind/@types/bun bumps.
