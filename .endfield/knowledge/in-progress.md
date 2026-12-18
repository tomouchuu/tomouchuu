# In progress / open (as of 2026-12-18, night)

Main code head = `3c824e9` (PR #40, merged by me 18 Dec 18:57 UTC, rebase); notes commits `[skip ci]` on top. CI/production deploy OK, 106 tests on main. Open issues: #14. Open PR: #41.

## Awaiting Thomas's go
- **PR #41 "Show now-playing from Cider, keep ListenBrainz as fallback"** (Thomas's ask, no issue), https://github.com/tomouchuu/tomouchuu/pull/41, branch `tm/cider-now-playing`, thread `mcp:126de0e9-141d-47eb-a24e-189c1aaf4d50`, worktree `/home/thomas/.t3/worktrees/personal/tm-5192f867-a099cc8f4c23a17d`. CI and Workers Builds passed; preview https://948bb773-tomouchuu.tomouchuu.workers.dev (its `/api/nowplaying` returned 200 with ListenBrainz data while Cider was paused). NOT merged: visual change, wait for "merge it". Screenshots are in the PR artifact `screenshots` (uploaded with the Endfield App token: so PR artifacts DO work on this personal repo; the identity test passed). 128 tests in 21 files, check 0 errors + 2 known warnings, build and deploy dry-run OK.
- What it does: new route `GET /api/nowplaying` (`src/routes/api/[...slugs]/cider.ts`, constant `CIDER_LINK_URL` holds the share link: Thomas can rotate it in Cider and update that one place); Worker fetches the Cider link (3 s timeout; ≤1 upstream call per 5 s per instance, failures included), maps title, artists (Apple Music URLs), album (+URL), artwork (`{w}x{h}` template at 300×300; only `music.apple.com` links and `mzstatic.com` artwork kept, nothing invented), playing state; `Cache-Control: public, max-age=5`; widget polls every 10 s and stops while the tab is hidden. Fallback to the existing ListenBrainz route logic (playing-now then last listen) when Cider errors, times out, returns a bad response, or reports paused/stopped/offline; if both fail the existing error/empty texts. Widget renamed to `components/homepage/now-playing`, query `queries/nowplaying.ts`; 48 px rounded thumbnail (headphones icon if the image fails), links open in a new tab with `noopener noreferrer`. Site has no CSP. `web-readme.md` updated. The Cider response: status, playback (playing, position, duration, timestamp), track (title, artists with URLs, album title/URL, artwork template, song URL); served with `max-age=5`, open CORS, 120 requests/min limit.
- Caveats: the "playing" branch was only tested with a fixture built from the paused response (Cider said "paused" all 5 times); paused counts as "nothing playing" so the widget shows ListenBrainz's last listen (a "Paused: …" display from Cider would be a small change in `parseCider`: ask Thomas). The worktree has an uncommitted `.endfield/knowledge/in-progress.md` copy (stale notes: force-remove at cleanup).
- After "merge it": pr_merge (rebase), root verification thread (CI, production deploy, live `/api/nowplaying` 200 and shape, home page widget renders without console errors, asset hashes new, ideally Thomas confirms the playing state works with Cider playing), remove worktree + local branch (force the stale notes file), pull main, update notes: `how-it-is-built` (Layout/API: `/api/nowplaying` Cider primary + ListenBrainz fallback, widget `now-playing`, tests 128, no secrets; `cider.ts` constant), `overview` (pages line, history Dec 18 #41, identity for artifacts confirmed working).

## Open / waiting
- **#14 Move busy-calendar's busy/free page here, archive busy-calendar** [large, planning]: open questions: page path, whether Effect comes along, who links to the old URL. Mine when he plans it. Move busy-calendar's `ci.yml` job (`check-and-build`) to `blacksmith-2vcpu-ubuntu-2404` when it starts (see `overview`).
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in the Cloudflare dashboard (prod + Previews base-config): tidying only, Thomas's.
- Japanese About text is my draft; Thomas said "looks fine". A native read by someone else is optional.
- Preview URLs now work on PRs after #35's explicit `previewUrls: true`.

## Facts
- Tests: 106 on main (128 on #41) in 19 (21) files; `bun run check` 0 errors + 2 known warnings. Old local branches (about 13 `tm/*`/`autonomous/*`) linger locally and on origin; harmless, delete on request.
- About bio lives in Paraglide `messages/en.json`/`ja.json` (three paragraphs stored in pieces around links/italics: inspirations, FF14, drums); locale by `PARAGLIDE_LOCALE` cookie, not `/ja` or Accept-Language; `/about` is prerendered English HTML that switches language after hydration. `LocaleWatcher` (`src/lib/components/locale-watcher`, in the root layout beside `ThemeWatcher`) sets `document.documentElement.lang` client-side (#40). `src/app.css` has `@source not "../.endfield"` and `"../*.md"` so notes commits no longer change the CSS hash (#37). `theme-color` meta follows the resolved theme (#34).
- PR #38 shipped without its `docs/screenshots/about-*.png` (Thomas asked); older screenshots on main (`theme-*`, `kit3-*`, `listenbrainz-*`) stay unless he asks. PR screenshots go in PR artifacts (see `overview`).

## Possible small follow-ups (only if Thomas wants; none filed)
- On the home page with the `ja` cookie, the job title and "Currently in <location>" stay English (needs new Japanese copy: his call).
- Toggle icon shows System until hydration for visitors with a saved Light/Dark.
- Vite pin 8.3.1 (no recorded reason; 8.4.x exists): separate decision.
- `.gitignore:7` still lists `.wrangler` (harmless).

## Small known cruft (mention only if relevant)
- Resume link hidden (`cv:` commented in `personal.ts`) but `static/thomas-moore-resume.pdf` still published.
- `tsconfig.tsbuildinfo` (405 KB) is committed.
- Twitter link/icon is the old twitter.com bird; Apple Music link uses the old itunes.apple.com profile format; footer `uchuu.dev` 308s to www.uchuu.dev (all noted, none requested).
