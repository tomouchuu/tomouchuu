# In progress / open (as of 2026-12-18, evening)

Main code head = `1b2fb55` (PR #38, merged by me on Thomas's go, 18 Dec 17:19 UTC, rebase); notes commits `[skip ci]` on top. Production deploy OK, live site serves the new build. Open issues: #14, #39. Open PR: #40.

## Awaiting Thomas's go
- **PR #40 "Set the html lang attribute from the active locale"** (closes #39, my own find from the #38 check), https://github.com/tomouchuu/tomouchuu/pull/40, branch `tm/set-html-lang-from-locale` (head 7d36b2e), thread `mcp:33ab56d5-ebc9-4439-a7b8-1e6ae4fb8710`, worktree `/home/thomas/.t3/worktrees/personal/tm-70b451d0-09ea5bf759dc2f68`. CI and Workers Builds passed; preview https://73ceefa2-tomouchuu.tomouchuu.workers.dev; merges cleanly (1 commit behind main, notes only). NOT merged: wait for "merge it" (it's an improvement; Thomas reviews). What it does: `src/app.html` already used `%paraglide.lang%` with `src/hooks.server.ts` replacing it, but `/about` is prerendered (`export const prerender = true`), so it's served as static `lang="en"`; a new `LocaleWatcher` (`src/lib/components/locale-watcher/index.svelte`) in the root layout next to `ThemeWatcher` sets `document.documentElement.lang` to the active locale on load (the language toggle reloads the page, so it runs after every switch). Limitation: on prerendered pages, crawlers and no-JS visitors still get `lang="en"`. Tests: new browser spec (en, ja, switching both ways; verified it fails when the watcher is broken); 106 tests, check 0 errors + 2 known warnings, build, deploy dry-run OK. No swarm used (two small files). Svelte autofixer unavailable. Note: a real fix for the static HTML would need locale-specific prerendered pages (e.g. `/ja/about`), out of scope.
- After "merge it": pr_merge (rebase), root verification thread (CI, production deploy, live check with Playwright: `document.documentElement.lang` en and ja, no console errors), remove worktree + local branch, pull main, update notes (tests 106; `how-it-is-built` gotcha: `/about` prerendered, `LocaleWatcher`).
- Tell Main/Thomas that #40 is ready (Thomas reads my chat; message Main).

## Open / waiting
- **#14 Move busy-calendar's busy/free page here, archive busy-calendar** [large, planning]: open questions: page path, whether Effect comes along, who links to the old URL. Mine when he plans it. Move busy-calendar's `ci.yml` job (`check-and-build`) to `blacksmith-2vcpu-ubuntu-2404` when it starts (see `overview`).
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in the Cloudflare dashboard (prod + Previews base-config): tidying only, Thomas's.
- Japanese About text is my draft; Thomas said "looks fine". A native read by someone else is optional.
- Preview URLs now work on PRs after #35's explicit `previewUrls: true`.

## Facts
- Tests: 103 on main (106 on #40) in 18 files; `bun run check` 0 errors + 2 known warnings. Main checkout clean; only the main worktree exists besides #40's. Old local branches (about 13 `tm/*`/`autonomous/*`) linger locally and on origin; harmless, delete on request.
- About bio lives in Paraglide `messages/en.json`/`ja.json` (three paragraphs stored in pieces around links/italics: inspirations, FF14, drums); locale by `PARAGLIDE_LOCALE` cookie, not `/ja` or Accept-Language; `/about` is prerendered English HTML that switches language after hydration. `src/app.css` has `@source not "../.endfield"` and `"../*.md"` so notes commits no longer change the CSS hash (#37). `theme-color` meta follows the resolved theme (#34).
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
