# In progress / open (as of 2026-12-18, night)

PR #41 (Cider now-playing, ListenBrainz fallback) merged by me on Thomas's "Looks good! Merge it": rebase-merged as 4bf0615, 2 checks passed. Open issues: #14. Open PRs: none.

## Running
- Verification thread `mcp:fa323347-31c0-49bd-99c7-791c26733956` for #41: CI + production Workers Builds on main; live `/`, `/about`, `/api/personal`, `/api/nowplaying` (source used, headers, shape; max two calls 6+ s apart; Cider URL never polled faster than 5 s), Playwright light/dark: widget renders, artwork img and link hosts, no console errors, `/api/nowplaying` requests no more than ~every 10 s over 35 s; old `/api/listenbrainz/latest` still answers; removes worktree `tm-5192f867-a099cc8f4c23a17d` (force-remove only the stale notes copy) + local branch `tm/cider-now-playing`; pulls main; check/test (expects 128 tests); reports file/constant names. Reports DEPLOY OK/FAILED. If fine: update notes only: `how-it-is-built` Layout/API (`/api/nowplaying` = Cider primary via `CIDER_LINK_URL` in `src/routes/api/[...slugs]/cider.ts`, ListenBrainz fallback, widget `components/homepage/now-playing`, query `queries/nowplaying.ts`, 128 tests in 21 files, ≤1 upstream Cider call per 5 s per instance, client poll 10 s paused when tab hidden), `overview` (pages line: now-playing from Cider with ListenBrainz fallback; history Dec 18 #41; artifacts rule confirmed working on this repo via `endfield-gh-token`). Thomas hasn't confirmed the PLAYING state live (Cider said paused when tested): mention it if relevant, he can confirm by playing something; paused shows ListenBrainz last listen.
- If it failed: tell Main + Thomas, fix or revert.

## Open / waiting
- **#14 Move busy-calendar's busy/free page here, archive busy-calendar** [large, planning]: open questions: page path, whether Effect comes along, who links to the old URL. Mine when he plans it. Move busy-calendar's `ci.yml` job (`check-and-build`) to `blacksmith-2vcpu-ubuntu-2404` when it starts (see `overview`).
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in the Cloudflare dashboard (prod + Previews base-config): tidying only, Thomas's.
- Japanese About text is my draft; Thomas said "looks fine". A native read by someone else is optional.
- Preview URLs now work on PRs after #35's explicit `previewUrls: true`.
- Cider share link: if Thomas rotates it in Cider, update `CIDER_LINK_URL` (one constant).

## Facts
- Tests: 128 in 21 files after #41; `bun run check` 0 errors + 2 known warnings. Old local branches (about 13 `tm/*`/`autonomous/*`) linger locally and on origin; harmless, delete on request.
- About bio lives in Paraglide `messages/en.json`/`ja.json` (three paragraphs stored in pieces around links/italics: inspirations, FF14, drums); locale by `PARAGLIDE_LOCALE` cookie, not `/ja` or Accept-Language; `/about` is prerendered English HTML that switches language after hydration. `LocaleWatcher` (`src/lib/components/locale-watcher`, in the root layout beside `ThemeWatcher`) sets `document.documentElement.lang` client-side (#40). `src/app.css` has `@source not "../.endfield"` and `"../*.md"` so notes commits no longer change the CSS hash (#37). `theme-color` meta follows the resolved theme (#34).
- PR #38 shipped without its `docs/screenshots/about-*.png` (Thomas asked); older screenshots on main (`theme-*`, `kit3-*`, `listenbrainz-*`) stay unless he asks. PR screenshots go in PR artifacts (see `overview`).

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
