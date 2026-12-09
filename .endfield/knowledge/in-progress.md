# In progress / open (as of 2026-12-09 22:00 UTC)

Main = `970b923` code-wise (PR #25 merged 9 Dec), plus note commits under `.endfield/` only. miina checkout was clean on main. Open issues: #14, #22, #24.

Done 9 Dec: PR #25 "Handle Lanyard failures in /api/personal" (Thomas merged): `fetchDiscordPresence()` never throws, `image`/`status`/`location` optional, typos fixed.

## Awaiting Thomas's review
- **PR #26 "Show ListenBrainz now-playing instead of Last.fm"** (closes #22), https://github.com/tomouchuu/tomouchuu/pull/26, branch `tm/replace-lastfm-listenbrainz-now-playing` (head 588199d), thread `mcp:8edda5f3-a9e4-41d7-8cc3-d05ec012f7c5`. CI and Workers Builds passed; GitHub says it merges cleanly (branch 2 commits behind main, only note commits). NOT merged: feature PR with visible change, Thomas reviews first (screenshots in `docs/screenshots/`, linked in the PR). Contents: `GET /api/listenbrainz/latest` (playing-now, falls back to last listen, 30 s cache in memory + `Cache-Control`, typed 502 on failure, 404 = "Nothing played recently"), new widget `homepage/listenbrainz/index.svelte` ("Now playing"/"Last played", MusicBrainz links, cover art only if confirmed), socials link now ListenBrainz profile, all Last.fm code and `LASTFM_API_KEY` removed (incl. `.dev.vars.example`), 72 tests pass. The old "for the Nth time" play count is dropped. Svelte MCP autofixer wasn't available to the thread.
- After merge (me): pull main, remove its worktree `/home/thomas/.t3/worktrees/personal/tm-e534a923-44a2dff8f5ce499d` and the old research worktree `/home/thomas/.t3/worktrees/personal/tm-e7c56975-f9547c1d8ddc179b` (PR #21 closed), verify CI/deploy/live widget at tomo.uchuu.dev, update notes: Last.fm is gone (remove Last.fm mentions from `overview`/`how-it-is-built`: route `lastfm.ts`, `last-fm` component, `LASTFM_API_KEY`, "hidden widget" text, Last.fm user TminatorT).
- After merge (Thomas/Perlica): delete the `LASTFM_API_KEY` Worker secret (`wrangler secret delete LASTFM_API_KEY`) and the Previews base-config secret.

## Waiting on Thomas
- **#24 Update GitHub README and website About** [small, planning]: refresh for 26/27: AI prompting, software and models used, inspirations, current projects; less FF14, more general gaming. Blocked on what he wants to say about himself.
- **#14 Move busy-calendar's busy/free page here, archive busy-calendar** [large, planning]: bring CalDAV code (with Effect pilot + tests), Fastmail creds as Worker secrets, redirect `busy-calendar.uchuu.dev`, archive repo. Open questions: page path, whether Effect comes along, who links to the old URL. Mine when he plans it (busy-calendar's T3 project is "calendar").

## Small known cruft (no issue filed; mention only if relevant)
- Resume link hidden (`cv:` commented in `personal.ts`) but `static/thomas-moore-resume.pdf` still published.
- Stale reed.co.uk work entry ("moving to react") in `personal.ts`: Thomas's call.
- `tsconfig.tsbuildinfo` (405 KB) is committed.
- Vitest sometimes prints a vite "transport was disconnected" SSR error after the summary; exit 0, also on plain main.
- Outdated deps: wrangler 4.145→4.172, vitest 5.0.3→5.1.2, playwright 1.63→1.65, vite pin 8.3.1 (8.4.2 out), svelte-check, minor tailwind/@types/bun bumps.
