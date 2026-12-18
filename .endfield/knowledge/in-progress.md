# In progress / open (as of 2026-12-18, evening)

PR #40 (html `lang` from the active locale, closes #39) merged by me on Main's relay of Thomas's bug-fix rule ("bug fixes merge on green"): rebase-merged as 3c824e9, 2 checks passed. Open issues: #14 (#39 closed by #40). Open PRs: none.

## Running
- Verification thread `mcp:58d7f578-10b6-42b4-b8dd-8e6e4eb6a652`: CI + production Workers Builds on main, live site serves the new build, Playwright: `document.documentElement.lang` is `en`/`ja` on `/about` and `/` with the `PARAGLIDE_LOCALE` cookie, no console errors (static curl still shows `lang="en"` on prerendered /about: documented limitation); removes worktree `tm-70b451d0-09ea5bf759dc2f68` + local branch `tm/set-html-lang-from-locale`; pulls main; check/test (expects 106 tests). Reports DEPLOY OK/FAILED. If fine: update notes only and don't report to Main (Main said only report if something goes wrong). If it failed: tell Main + Thomas, fix or revert.
- When done: update notes: tests 106; `how-it-is-built` gotcha: `/about` is prerendered English HTML, `LocaleWatcher` (`src/lib/components/locale-watcher`) sets `document.documentElement.lang` client-side next to `ThemeWatcher`; real server-side lang would need per-locale prerendered pages (out of scope).

## Open / waiting
- **#14 Move busy-calendar's busy/free page here, archive busy-calendar** [large, planning]: open questions: page path, whether Effect comes along, who links to the old URL. Mine when he plans it. Move busy-calendar's `ci.yml` job (`check-and-build`) to `blacksmith-2vcpu-ubuntu-2404` when it starts (see `overview`).
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in the Cloudflare dashboard (prod + Previews base-config): tidying only, Thomas's.
- Japanese About text is my draft; Thomas said "looks fine". A native read by someone else is optional.
- Preview URLs now work on PRs after #35's explicit `previewUrls: true`.

## Facts
- Tests: 106 in 19 files (after #40); `bun run check` 0 errors + 2 known warnings. Old local branches (about 13 `tm/*`/`autonomous/*`) linger locally and on origin; harmless, delete on request.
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
