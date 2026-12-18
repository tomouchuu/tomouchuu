# In progress / open (as of 2026-12-18, evening)

Open PRs: none yet. Main code head = `1b2fb55` (PR #38, merged by me on Thomas's go, 18 Dec 17:19 UTC, rebase); notes commits `[skip ci]` on top. Production deploy OK, live site serves the new build. Open issues: #14, #39. Everything else done: #33 and #36 closed (PRs #34 and #37 were merged by Thomas himself on GitHub on 10 Dec 19:36 UTC; always confirm PR state before saying something is waiting).

## Running
- **#39 Set the html `lang` attribute from the active locale** [autonomous, small], my own find from the #38 check: thread `mcp:33ab56d5-ebc9-4439-a7b8-1e6ae4fb8710` (worktree, swarm line, started at the 18 Dec evening nudge). Locale comes from the `PARAGLIDE_LOCALE` cookie client-side; pages are pre-built English; fix is server-side `%lang%` only if pages aren't prerendered, otherwise a small client-side `document.documentElement.lang` update (state limitation in the PR). No copy change, no screenshots. PR `Closes #39`, NOT merged by the thread. It's a small bug-fix-ish improvement: tell Main/Thomas when ready, wait for "merge it" (he reviews improvements), then pr_merge (rebase), root verification thread (CI, production deploy, live check with Playwright: `document.documentElement.lang` en and ja), remove worktree + local branch, pull main, update notes (tests count).

## Open / waiting
- **#14 Move busy-calendar's busy/free page here, archive busy-calendar** [large, planning]: open questions: page path, whether Effect comes along, who links to the old URL. Mine when he plans it. Move busy-calendar's `ci.yml` job (`check-and-build`) to `blacksmith-2vcpu-ubuntu-2404` when it starts (see `overview`).
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in the Cloudflare dashboard (prod + Previews base-config): tidying only, Thomas's.
- Japanese About text is my draft; Thomas said "looks fine". A native read by someone else is optional.
- Preview URLs now work on PRs (e.g. #38's preview https://ee2ee2a9-tomouchuu.tomouchuu.workers.dev) after #35's explicit `previewUrls: true`.

## Facts
- Tests: 103 in 18 files; `bun run check` 0 errors + 2 known warnings. Main checkout clean; only the main worktree exists. Old local branches (about 13 `tm/*`/`autonomous/*`) linger locally and on origin; harmless, delete on request.
- About bio lives in Paraglide `messages/en.json`/`ja.json` (three paragraphs stored in pieces around links/italics: inspirations, FF14, drums); locale by `PARAGLIDE_LOCALE` cookie, not `/ja` or Accept-Language. `src/app.css` has `@source not "../.endfield"` and `"../*.md"` so notes commits no longer change the CSS hash (#37). `theme-color` meta follows the resolved theme (#34).
- PR #38 shipped without its `docs/screenshots/about-*.png` (Thomas asked); older screenshots on main (`theme-*`, `kit3-*`, `listenbrainz-*`) stay unless he asks. New rule (18 Dec): PR screenshots go in PR artifacts, not files (see `overview`); untested whether the Endfield App can write PR artifacts on this personal repo.

## Possible small follow-ups (only if Thomas wants; none filed)
- Toggle icon shows System until hydration for visitors with a saved Light/Dark.
- Vite pin 8.3.1 (no recorded reason; 8.4.x exists): separate decision.
- `.gitignore:7` still lists `.wrangler` (harmless).

## Small known cruft (mention only if relevant)
- Resume link hidden (`cv:` commented in `personal.ts`) but `static/thomas-moore-resume.pdf` still published.
- `tsconfig.tsbuildinfo` (405 KB) is committed.
- ListenBrainz widget dropped the old "for the Nth time" play count.
- Twitter link/icon is the old twitter.com bird; Apple Music link uses the old itunes.apple.com profile format; footer `uchuu.dev` 308s to www.uchuu.dev (all noted, none requested).
