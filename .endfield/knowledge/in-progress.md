# In progress / open (as of 2026-12-19/20)

Nothing merging. Open PRs: none. Main code head = `b1ccb96` (PR #44, Pastel redesign); notes commits `[skip ci]` on top. 133 tests, check 0 errors + 2 known warnings. Open issues: #14.

## #14 STARTED (Thomas, at a backlog nudge, "You can work on 14!")
Move busy-calendar's busy/free page into this repo and archive busy-calendar. Thomas's answers: (1) **path: `/calendar`** ("or something like that"); (2) **Effect: "I'd maybe convert the whole app to Effect so we get the best use out of it"** (scope not yet confirmed: whole personal site vs calendar only; my suggestion is phases: (a) port the calendar page + its Effect-based server code with tests, (b) convert the personal site's API handlers (`personal.ts`, `cider.ts`, `listenbrainz.ts`, `nowplaying.ts`) to Effect, (c) front end stays Svelte; ask him to confirm after the study); (3) **redirect: Thomas sets up the redirect on the old URL himself** ("so all good"), so I don't touch DNS/redirects.
- Step 1 (running): read-only study thread `mcp:7b269955-5aaa-40cc-9620-152df6f8d77c` (T3 project "calendar", root, no changes): what busy-calendar does, stack, Effect pilot, tests, secrets (names only), deploy/domain, dependencies that might not run on a Worker, UI vs the Pastel design, how it fits in the personal repo (Elysia route vs SvelteKit, `src/routes/calendar/`), who links to the old URL, busy-calendar's CI runner labels and open PRs/issues, and risks + a phased sizing.
- Questions Thomas still needs to answer (asked in my reply): Effect scope (whole site vs calendar first); who sets the Fastmail secrets as Worker secrets (only he can: Perlica has no Cloudflare credential; I give exact `cf workers secrets update` names/commands/timing, ideally set BEFORE the merge); OK to archive uchuudev/busy-calendar after the page is live and his redirect works (reversible: archive only, no deletion).
- Plan after the study: (1) summarize findings + plan to Thomas; (2) launch ONE worktree thread at a time (swarm line; miina is memory-constrained: one heavy command at a time) for phase (a): port to `src/routes/calendar/` + server code (Effect) + tests + Pastel styling + en/ja strings if needed, screenshots as PR artifact via `endfield-gh-token`, `Closes tomouchuu/tomouchuu#14` only on the last PR (earlier PRs `Refs #14`); NOT merged, Thomas reviews (feature PR: "merge it"); (3) secrets set by Thomas before merge; (4) after merge: verification thread (CI, production deploy, live `/calendar` shows busy/free, no leaks of private event details), (5) then phase (b) as separate PRs if he confirms; (6) archive busy-calendar (via a thread acting as the Endfield App on uchuudev/busy-calendar: `gh repo archive`), move busy-calendar's CI to Blacksmith ONLY if I still change anything there (archiving makes it moot), update my notes and Main.
- Rule reminders: privacy: the page must expose only busy/free blocks as before (no event titles or details) unless Thomas says otherwise; keep copy changes minimal and in his voice; no secret values in logs/PRs; screenshots only as PR artifacts.

## Not yet verified
- **The Cider PLAYING path live** (artwork from mzstatic.com, Apple Music links on title/artist/album): never exercised against the real service because Cider reported paused every time it was checked (the playing branch is covered by a fixture only). Thomas can confirm by playing something and looking at tomo.uchuu.dev; if the mapping is off, fix in `cider.ts` (`parseCider`). Ask once, lightly, if it comes up.

## Open / waiting
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in the Cloudflare dashboard (prod + Previews base-config): tidying only, Thomas's.
- Japanese About text is my draft; Thomas said "looks fine". A native read by someone else is optional.
- Cider share link: if Thomas rotates it in Cider, update `CIDER_LINK_URL` in `src/routes/api/[...slugs]/cider.ts` (one constant).

## Facts
- Tests: 133 in 23 files; `bun run check` 0 errors + 2 known warnings. Old local branches (about 13 `tm/*`/`autonomous/*`) linger locally and on origin; harmless, delete on request. A stale gitignored `.svelte-kit/.svelte-check` cache reappears after renames: delete it if `check` reports errors about removed components.
- About bio lives in Paraglide `messages/en.json`/`ja.json`; locale by `PARAGLIDE_LOCALE` cookie; `/about` prerendered English HTML switching language after hydration; `LocaleWatcher` sets `lang` client-side (#40). Design tokens/components: see `how-it-is-built`.
- PR screenshots go in PR artifacts, uploaded via `endfield-gh-token` (see `overview`; worked for #41, #42, #44). Older screenshots on main (`theme-*`, `kit3-*`, `listenbrainz-*`) stay unless Thomas asks.
- miina memory: one heavy thread at a time (overload on 18-19 Dec).

## Possible small follow-ups (only if Thomas wants; none filed)
- Show "Paused: …" from Cider instead of falling back to ListenBrainz when paused (small change in `parseCider`).
- On the home page with the `ja` cookie, the job title and "Currently in <location>" stay English (needs new Japanese copy: his call).
- A very long track title on a phone could push the home page a few pixels past the window (the phone fit is exact; a two-line title fits).
- Vite pin 8.3.1 (no recorded reason; 8.4.x exists): separate decision.
- `.gitignore:7` still lists `.wrangler` (harmless).

## Small known cruft (mention only if relevant)
- Resume link hidden (`cv:` commented in `personal.ts`) but `static/thomas-moore-resume.pdf` still published.
- `tsconfig.tsbuildinfo` (405 KB) is committed.
- Twitter link/icon is the old twitter.com bird; Apple Music link uses the old itunes.apple.com profile format; footer `uchuu.dev` 308s to www.uchuu.dev (all noted, none requested).
