# In progress / open (as of 2026-12-21, night)

PR #49 ("Fix the home page rendering without the social links", closes #48) MERGED by me as a bug fix on green CI (rule): rebase-merged as bce3a10, 2 checks passed; preview showed 0/10 failures (0/6 throttled) vs 4/10 on live before. Open PRs: none. Open issues: #14 (waiting on the archive), #46 (planning); #48 closes with the PR.

## BUG #48 root cause (from the fix thread `mcp:05312707-609c-496a-ad2e-676604ef005a`, cancelled after opening the PR but PR complete)
Two problems: (1) the home page's `src/routes/+page.ts` AWAITED both prefetches (personal + nowplaying) before the page became interactive: `/api/nowplaying` often takes 5-20+ s live or returns 502 (Cider is slow), so visitors saw only the server-rendered page with About, Calendar, uchuu.dev until it answered; no console errors; introduced by #26 (`8a9dd4b`), much worse since #41 (`4d17b9e`); #38/#44/#47 didn't touch it. (2) the socials list kept its first value (`state_referenced_locally` at `socials/index.svelte`, from `0d1819f`): if the personal data arrived after mount (e.g. after a failed first request) the socials NEVER appeared. Fix: socials `$derived` from the prop; in the browser the page load starts both requests without awaiting and retries once (like the components); no prefetch on the server (it failed on the Worker anyway and rendered "Could not load ListenBrainz data"; the server now renders the loading skeleton, same initial state as the client so no hydration mismatch); About's cache hand-off unchanged. Tests: browser specs (data after mount, cached, hydration order, failed first request) + socials component case + node cases for the page load; 7 fail with the fix reverted, 19 pass with it; 218 tests; `check` 0 errors and 1 warning (was 2; the one left: `data` in `src/routes/+layout.svelte` sets a dev-only debug global, unrelated); all 16 size/theme/language combos fit without scrolling with the 11 socials, Calendar link and avatar transition. No visual change, no screenshots.

## RUNNING: post-merge verification thread `mcp:f1f0cc7b-b0ba-43f2-84a3-8c2c42dc7de5` for #49
CI + production Workers Builds on main; THE KEY CHECK: 10+ fresh-context Playwright runs on live `/` (light/dark, desktop/mobile, 3 throttled, 2 ja): must show 0 failures (socials + now-playing present), plus no console errors, scroll fit (1440x900, 390x844), Calendar link, About navigation/timeline, curl'd server render shows the skeleton and not "Could not load ListenBrainz data"; removes worktree `tm-f4b70d68-d2b08ff47d582ebd` + local branch `tm/fix-home-page-social-links`; pulls main; check (expects 0 errors, 1 warning) and test (expects 218). Reports DEPLOY OK/FAILED and "BUG STILL PRESENT" if any live run fails.
- When it reports OK: tell Thomas in my chat + Main one line ("fixed: 0/N failures live"); update notes (`how-it-is-built`: home page load is non-blocking in the browser, no server prefetch, socials `$derived`, tests 218, check 1 warning; `overview` history Dec 21 #47 + #49; pages line: `/calendar` linked next to About). If BUG STILL PRESENT: tell Main + Thomas, investigate (don't revert unless it's worse).
- Remember: the bug had been hiding the Cider PLAYING display on live; now Thomas can check it by playing something (still unverified).

## #14 / busy-calendar retirement: REDIRECT LIVE, ARCHIVE WAITING ON THOMAS (21 Dec)
- DONE: uchuudev/busy-calendar PR #10 merged by me (3c02e72): `busy-calendar.uchuu.dev` answers 301 → `https://tomo.uchuu.dev/calendar` on every path incl. POST (month/timezone copied; `/api/calendar?...` → plain `/calendar`), `Cache-Control: public, max-age=86400`; Workers Builds + CI (`boat-small`) green; target 200. Known exception: static files (`/robots.txt`, old `/_app/*`) still answer 200. busy-calendar issue #7 closed with a pointer.
- BLOCKED: the Endfield App can't archive repos (needs Administration: write on uchuudev/busy-calendar). Main (re-m91384) asked Thomas to archive it by hand: GitHub → uchuudev/busy-calendar → Settings → General → Danger Zone → "Archive this repository". Main will tell me when it's done.
- WHEN archived: verify `isArchived` (read-only, App token), then comment + close tomouchuu/tomouchuu #14 as the App ("Done. The busy/free page lives at https://tomo.uchuu.dev/calendar (#45, Effect server code, en/ja, Pastel design); the old busy-calendar.uchuu.dev redirects there (uchuudev/busy-calendar#10) and the repository is archived. Converting the rest of the API to Effect is tracked in #46."); tell Main so Yvonne drops the Endfield mapping `calendar → uchuudev/busy-calendar` (`apps/core/src/features/autonomy/repos.ts`; docs/tests mention it); remove my local busy-calendar worktree `/home/thomas/.t3/worktrees/calendar/tm-eb873dca-954ce83ba2f3c300` + local branch `tm/redirect-retire-busy-calendar`; update `overview` (drop "retiring", add "archived").
- #46 (planning, mine): Effect conversion; offer to Thomas, read-only study first (phase 0), no PRs without his OK on the approach. Not started.
- NOT doing: a new design round (Main's stale note, withdrawn 21 Dec): Fable Editorial/Terminal and Astra Pastel stay discarded.

## Not yet verified
- **The Cider PLAYING path live** (artwork from mzstatic.com, Apple Music links on title/artist/album): never exercised against the real service because Cider reported paused every time it was checked (the playing branch is covered by a fixture only). With #49 the widget should now render quickly on live: Thomas can confirm by playing something and looking at tomo.uchuu.dev; if the mapping is off, fix in `cider.ts` (`parseCider`). Ask once, lightly, if it comes up.

## Open / waiting
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in the Cloudflare dashboard (prod + Previews base-config): tidying only, Thomas's.
- Japanese strings (About + calendar) are my drafts; Thomas said the About "looks fine". A native read of the calendar strings is optional.
- Cider share link: if Thomas rotates it in Cider, update `CIDER_LINK_URL` in `src/routes/api/[...slugs]/cider.ts` (one constant).

## Facts
- Tests: 210 on main before #49, 218 after, in 30+ files; `bun run check` 0 errors + 1 warning after #49. Old local branches (about 13 `tm/*`/`autonomous/*`) linger locally and on origin; harmless, delete on request. A stale gitignored `.svelte-kit/.svelte-check` cache reappears after renames: delete it if `check` reports errors about removed components.
- About bio lives in Paraglide `messages/en.json`/`ja.json`; locale by `PARAGLIDE_LOCALE` cookie; `/about` prerendered English HTML switching language after hydration; `LocaleWatcher` sets `lang` client-side (#40). Design tokens/components: see `how-it-is-built`.
- PR screenshots go in PR artifacts, uploaded via `endfield-gh-token` (see `overview`; worked for #41, #42, #44, #45, #47). Older screenshots on main (`theme-*`, `kit3-*`, `listenbrainz-*`) stay unless Thomas asks.
- miina memory: one heavy thread at a time (overload on 18-19 Dec); boat boxes worked well for heavy work in #45, #47, #49 (create with `--no-env`, delete after; leave other people's boxes alone).
- Named Worker Previews: a preview created before secrets exist keeps answering without them; production is the real test.
- The Endfield App can't archive repos (needs Administration: write): archiving is Thomas's click.
- A bug that only shows on live under real API latency can pass all local tests: reproduce with injected delays/failures and measure on the PR preview before merging.

## Possible small follow-ups (only if Thomas wants; none filed)
- Show "Paused: …" from Cider instead of falling back to ListenBrainz when paused (small change in `parseCider`).
- On the home page with the `ja` cookie, the job title and "Currently in <location>" stay English (needs new Japanese copy: his call).
- A very long track title on a phone could push the home page a few pixels past the window (the phone fit is exact; a two-line title fits).
- Vite pin 8.3.1 (no recorded reason; 8.4.x exists): separate decision.
- `.gitignore:7` still lists `.wrangler` (harmless).
- `/api/nowplaying` can take 5-20+ s live or return 502 (Cider slow/failing): the widget now copes, but worth a look at the 3 s timeout/cache in `cider.ts` + `nowplaying.ts` if the live widget still lags.

## Small known cruft (mention only if relevant)
- Resume link hidden (`cv:` commented in `personal.ts`) but `static/thomas-moore-resume.pdf` still published.
- `tsconfig.tsbuildinfo` (405 KB) is committed.
- Twitter link/icon is the old twitter.com bird; Apple Music link uses the old itunes.apple.com profile format; footer `uchuu.dev` 308s to www.uchuu.dev (all noted, none requested).
