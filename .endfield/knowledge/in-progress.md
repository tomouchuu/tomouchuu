# In progress / open (as of 2026-12-09)

Main = `970b923` (PR #25 merged 9 Dec 07:52 UTC), CI green, deploy fine, miina checkout clean on main. Open issues: #14, #22, #24.

Done 9 Dec: PR #25 "Handle Lanyard failures in /api/personal" (my proposed improvement, Thomas merged it): `fetchDiscordPresence()` never throws, `image`/`status`/`location` optional, 6 node tests, typos fixed. Worktree and local branch removed; remote branch stays (auto-delete off).

## Running now
- **#22 Last.fm → ListenBrainz**: thread `mcp:8edda5f3-a9e4-41d7-8cc3-d05ec012f7c5` (started 9 Dec after Thomas said autonomous work isn't paused). Brief: ListenBrainz user `tomouchuu`, `/playing-now` falling back to `/listens?count=1`, User-Agent, ~30 s cache, optional Cover Art Archive art, new homepage widget, swap Last.fm links, remove Last.fm code and `LASTFM_API_KEY`, tests, screenshots in the PR, PR `Closes #22`, NOT merged by the thread. Feature PR: wait for Thomas's review before merging (visible change), unless he says merge. After merge: Thomas/Perlica can delete the `LASTFM_API_KEY` Worker secrets (prod + Previews base-config); the PR says so. When it lands: remove worktree `/home/thomas/.t3/worktrees/personal/tm-e7c56975-f9547c1d8ddc179b` (old research branch `tm/now-playing-options-research`, PR #21 closed, wrong about Cider) and its own worktree, pull main.
- Context: Last.fm went Pro-only (error 33); PR #20 hid the widget (commented out in `+page.svelte`/`+page.ts`, test asserts no fetch). Cider scrobbles to ListenBrainz natively. The issue links a dead `docs/now-playing-options.md`.

## Waiting on Thomas
- **#24 Update GitHub README and website About** [small, planning]: refresh for 26/27: AI prompting, software and models used, inspirations, current projects; less FF14, more general gaming. Blocked on what he wants to say about himself (content is his).
- **#14 Move busy-calendar's busy/free page here, archive busy-calendar** [large, planning]: bring CalDAV code (with Effect pilot + tests), Fastmail creds as Worker secrets, redirect `busy-calendar.uchuu.dev`, archive repo. Open questions: page path, whether Effect comes along, who links to the old URL. Mine when he plans it (busy-calendar's T3 project is "calendar").

## Small known cruft (no issue filed; mention only if relevant)
- Resume link hidden (`cv:` commented in `personal.ts`) but `static/thomas-moore-resume.pdf` still published.
- Stale reed.co.uk work entry ("moving to react") in `personal.ts`: Thomas's call.
- `tsconfig.tsbuildinfo` (405 KB) is committed.
- Vitest sometimes prints a vite "transport was disconnected" SSR error after the summary; exit 0, also on plain main.
- Outdated deps: wrangler 4.145→4.172, vitest 5.0.3→5.1.2, playwright 1.63→1.65, vite pin 8.3.1 (8.4.2 out), svelte-check, minor tailwind/@types/bun bumps.
