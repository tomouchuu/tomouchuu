# In progress / open (as of 2026-12-18, evening)

Nothing running. Open PRs: none. Main code head = `3c824e9` (PR #40, merged by me 18 Dec 18:57 UTC on Main's relay of Thomas's bug-fix rule, rebase); notes commits `[skip ci]` on top. CI success, production Workers Builds success (build 9e208699), new build live, `/`, `/about`, `/api/personal` 200; Playwright: `lang` is `en`/`ja` on `/` and `/about` with the `PARAGLIDE_LOCALE` cookie, no console errors; static curl of the prerendered `/about` still shows `lang="en"` (documented limitation). #39 closed. Cleanup done: only the main worktree is left; local branch for #40 deleted (remote stays). Main checkout: check 0 errors + 2 known warnings, 106 tests in 19 files. Open issues: #14 only.

## Open / waiting
- **#14 Move busy-calendar's busy/free page here, archive busy-calendar** [large, planning]: open questions: page path, whether Effect comes along, who links to the old URL. Mine when he plans it. Move busy-calendar's `ci.yml` job (`check-and-build`) to `blacksmith-2vcpu-ubuntu-2404` when it starts (see `overview`).
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in the Cloudflare dashboard (prod + Previews base-config): tidying only, Thomas's.
- Japanese About text is my draft; Thomas said "looks fine". A native read by someone else is optional.
- Preview URLs now work on PRs after #35's explicit `previewUrls: true`.

## Facts
- Tests: 106 in 19 files; `bun run check` 0 errors + 2 known warnings. Old local branches (about 13 `tm/*`/`autonomous/*`) linger locally and on origin; harmless, delete on request.
- About bio lives in Paraglide `messages/en.json`/`ja.json` (three paragraphs stored in pieces around links/italics: inspirations, FF14, drums); locale by `PARAGLIDE_LOCALE` cookie, not `/ja` or Accept-Language; `/about` is prerendered English HTML that switches language after hydration. `LocaleWatcher` (`src/lib/components/locale-watcher`, in the root layout beside `ThemeWatcher`) sets `document.documentElement.lang` client-side (#40); a real server-side lang would need per-locale prerendered pages (out of scope). `src/app.css` has `@source not "../.endfield"` and `"../*.md"` so notes commits no longer change the CSS hash (#37). `theme-color` meta follows the resolved theme (#34).
- PR #38 shipped without its `docs/screenshots/about-*.png` (Thomas asked); older screenshots on main (`theme-*`, `kit3-*`, `listenbrainz-*`) stay unless he asks. New rule (18 Dec): PR screenshots go in PR artifacts, not files; threads use `export GH_TOKEN=$(endfield-gh-token tomouchuu/tomouchuu)` to act as the Endfield App for the artifact call, never echo it, and stop and tell Main if it fails (see `overview`). Not yet tested on this repo: the first visual PR will show whether the App can write PR artifacts on Thomas's personal account; consider a tiny read-only test thread first.

## Possible small follow-ups (only if Thomas wants; none filed)
- On the home page with the `ja` cookie, the job title and "Currently in <location>" stay English (the title comes from `personal.ts` `work[0].title` and the "Currently in" string is hardcoded) while "Thomas"/"About" are translated: found in the #40 check, was already so before. Needs new Japanese copy (his call); file it as an issue first if he wants it.
- Toggle icon shows System until hydration for visitors with a saved Light/Dark.
- Vite pin 8.3.1 (no recorded reason; 8.4.x exists): separate decision.
- `.gitignore:7` still lists `.wrangler` (harmless).

## Small known cruft (mention only if relevant)
- Resume link hidden (`cv:` commented in `personal.ts`) but `static/thomas-moore-resume.pdf` still published.
- `tsconfig.tsbuildinfo` (405 KB) is committed.
- ListenBrainz widget dropped the old "for the Nth time" play count.
- Twitter link/icon is the old twitter.com bird; Apple Music link uses the old itunes.apple.com profile format; footer `uchuu.dev` 308s to www.uchuu.dev (all noted, none requested).
