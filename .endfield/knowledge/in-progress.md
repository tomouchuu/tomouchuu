# In progress / open (as of 2026-12-18, night)

Nothing running. Open PRs: none. Main code head = `4bf0615` (PR #41, Cider now-playing, merged by me on Thomas's "Looks good! Merge it", 18 Dec 21:57 UTC, rebase); notes commits `[skip ci]` on top. CI success, production Workers Builds success (build fef7ea7d), new build live (hashes match a scratch build), `/`, `/about`, `/api/personal` 200, `/api/listenbrainz/latest` still 200, `/api/nowplaying` 200 with `Cache-Control: public, max-age=5` (source was ListenBrainz because Cider wasn't playing), widget renders "Last played: ..." in light and dark with no console errors, polling about every 10-11 s. Cleanup done: only the main worktree is left; local branch `tm/cider-now-playing` deleted (remote stays). Main checkout: check 0 errors + 2 known warnings, 128 tests in 21 files. Open issues: #14 only.

## Not yet verified
- **The Cider PLAYING path live** (artwork from mzstatic.com, Apple Music links on title/artist/album): never exercised against the real service because Cider reported paused every time it was checked (the playing branch is covered by a fixture only). Thomas can confirm by playing something and looking at tomo.uchuu.dev; if the mapping is off, fix in `cider.ts` (`parseCider`). Ask once, lightly, if it comes up.

## Open / waiting
- **#14 Move busy-calendar's busy/free page here, archive busy-calendar** [large, planning]: open questions: page path, whether Effect comes along, who links to the old URL. Mine when he plans it. Move busy-calendar's `ci.yml` job (`check-and-build`) to `blacksmith-2vcpu-ubuntu-2404` when it starts (see `overview`).
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in the Cloudflare dashboard (prod + Previews base-config): tidying only, Thomas's.
- Japanese About text is my draft; Thomas said "looks fine". A native read by someone else is optional.
- Cider share link: if Thomas rotates it in Cider, update `CIDER_LINK_URL` in `src/routes/api/[...slugs]/cider.ts` (one constant).

## Facts
- Tests: 128 in 21 files; `bun run check` 0 errors + 2 known warnings. Old local branches (about 13 `tm/*`/`autonomous/*`) linger locally and on origin; harmless, delete on request. A stale gitignored `.svelte-kit/.svelte-check` cache reappears after renames: delete it if `check` reports errors about removed components.
- About bio lives in Paraglide `messages/en.json`/`ja.json` (three paragraphs stored in pieces around links/italics: inspirations, FF14, drums); locale by `PARAGLIDE_LOCALE` cookie, not `/ja` or Accept-Language; `/about` is prerendered English HTML that switches language after hydration. `LocaleWatcher` (`src/lib/components/locale-watcher`, in the root layout beside `ThemeWatcher`) sets `document.documentElement.lang` client-side (#40). `src/app.css` has `@source not "../.endfield"` and `"../*.md"` so notes commits no longer change the CSS hash (#37). `theme-color` meta follows the resolved theme (#34).
- PR #38 shipped without its `docs/screenshots/about-*.png` (Thomas asked); older screenshots on main (`theme-*`, `kit3-*`, `listenbrainz-*`) stay unless he asks. PR screenshots go in PR artifacts, uploaded via `endfield-gh-token` (see `overview`; worked for #41).

## Possible small follow-ups (only if Thomas wants; none filed)
- Show "Paused: …" from Cider instead of falling back to ListenBrainz when paused (small change in `parseCider`).
- On the home page with the `ja` cookie, the job title and "Currently in <location>" stay English (needs new Japanese copy: his call).
- Toggle icon shows System until hydration for visitors with a saved Light/Dark.
- Vite pin 8.3.1 (no recorded reason; 8.4.x exists): separate decision.
- `.gitignore:7` still lists `.wrangler` (harmless).

## Small known cruft (mention only if relevant)
- Resume link hidden (`cv:` commented in `personal.ts`) but `static/thomas-moore-resume.pdf` still published.
- `tsconfig.tsbuildinfo` (405 KB) is committed.
- Twitter link/icon is the old twitter.com bird; Apple Music link uses the old itunes.apple.com profile format; footer `uchuu.dev` 308s to www.uchuu.dev (all noted, none requested).
