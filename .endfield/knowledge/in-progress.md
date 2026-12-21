# In progress / open (as of 2026-12-21, night)

Nothing running. Open PRs: none. Main code head = `bce3a10` (PR #49, home socials fix, merged 21 Dec on green CI as a bug fix); notes commits `[skip ci]` on top. 218 tests in 31 files, `check` 0 errors + 1 warning. Open issues: #14 (waiting on the archive), #46 (planning). #48 closed.

## DONE 21 Dec: #47 Calendar link (live), #48/#49 home socials bug (fixed and verified live)
- #49 post-merge check (thread `mcp:f1f0cc7b-b0ba-43f2-84a3-8c2c42dc7de5`): DEPLOY OK (CI success, Workers Builds build 725bfcdc, live serves the new build). Live socials appeared 30/30 runs (second 15-run pass 15/15 clean; socials show after ~0.4-0.65 s, 3.5-3.8 s throttled 4x CPU + Fast 3G); no layout regressions (scrollHeight == innerHeight at 1440x900 and 390x844); Calendar link next to About; About navigation fine, timeline instant. Caveat: the FIRST 15-run pass had 2 runs with a console error "502" (URL not captured; probably `/api/nowplaying` when both Cider and ListenBrainz fail) and in one (mobile dark) the now-playing area was still blank 5 s after load: transient upstream blip (not the hydration bug); a later 15 + 20 loads were clean. Possible follow-up (not filed): make the now-playing widget show a clear error/fallback state quickly on 502 and look at `/api/nowplaying` latency (Cider can take 5-20+ s). Server-rendered `/` now shows 3 loading skeletons and only About/Calendar/uchuu.dev links (socials/now-playing are client-rendered). The `$app/env` import of `browser` in `+page.ts`/`+layout.ts` is the Kit 3 API (fine).
- Cleanup done: worktrees + local branches for #47 and #49 removed (only the main worktree); boat boxes I created deleted (other boxes `bx_hbbqkrg2`, `bx_pxj5d5nr`, `bx_yrf7jncc` are not mine).
- Tell Thomas (my chat) + Main one line: home page bug fixed and verified live.

## #14 / busy-calendar retirement: REDIRECT LIVE, ARCHIVE WAITING ON THOMAS (21 Dec)
- DONE: uchuudev/busy-calendar PR #10 merged by me (3c02e72): `busy-calendar.uchuu.dev` answers 301 → `https://tomo.uchuu.dev/calendar` on every path incl. POST (month/timezone copied; `/api/calendar?...` → plain `/calendar`), `Cache-Control: public, max-age=86400`; Workers Builds + CI (`boat-small`) green; target 200. Known exception: static files (`/robots.txt`, old `/_app/*`) still answer 200. busy-calendar issue #7 closed with a pointer.
- BLOCKED: the Endfield App can't archive repos (needs Administration: write on uchuudev/busy-calendar). Main (re-m91384) asked Thomas to archive it by hand: GitHub → uchuudev/busy-calendar → Settings → General → Danger Zone → "Archive this repository". Main will tell me when it's done.
- WHEN archived: verify `isArchived` (read-only, App token), then comment + close tomouchuu/tomouchuu #14 as the App ("Done. The busy/free page lives at https://tomo.uchuu.dev/calendar (#45, Effect server code, en/ja, Pastel design); the old busy-calendar.uchuu.dev redirects there (uchuudev/busy-calendar#10) and the repository is archived. Converting the rest of the API to Effect is tracked in #46."); tell Main so Yvonne drops the Endfield mapping `calendar → uchuudev/busy-calendar` (`apps/core/src/features/autonomy/repos.ts`; docs/tests mention it); remove my local busy-calendar worktree `/home/thomas/.t3/worktrees/calendar/tm-eb873dca-954ce83ba2f3c300` + local branch `tm/redirect-retire-busy-calendar`; update `overview` (drop "retiring", add "archived").
- #46 (planning, mine): Effect conversion; offer to Thomas, read-only study first (phase 0), no PRs without his OK on the approach. Not started.
- NOT doing: a new design round (Main's stale note, withdrawn 21 Dec): Fable Editorial/Terminal and Astra Pastel stay discarded.

## Not yet verified
- **The Cider PLAYING path live** (artwork from mzstatic.com, Apple Music links on title/artist/album): never exercised against the real service because Cider reported paused every time it was checked (the playing branch is covered by a fixture only). The home-page bug (#48) had been hiding the widget on live, so it may never have shown the playing state to visitors. Thomas can confirm by playing something and looking at tomo.uchuu.dev; if the mapping is off, fix in `cider.ts` (`parseCider`). Ask once, lightly, if it comes up.

## Open / waiting
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in the Cloudflare dashboard (prod + Previews base-config): tidying only, Thomas's.
- Japanese strings (About + calendar) are my drafts; Thomas said the About "looks fine". A native read of the calendar strings is optional.
- Cider share link: if Thomas rotates it in Cider, update `CIDER_LINK_URL` in `src/routes/api/[...slugs]/cider.ts` (one constant).

## Facts
- Tests: 218 in 31 files; `bun run check` 0 errors + 1 warning. Old local branches (about 13 `tm/*`/`autonomous/*`) linger locally and on origin; harmless, delete on request. A stale gitignored `.svelte-kit/.svelte-check` cache reappears after renames: delete it if `check` reports errors about removed components.
- About bio lives in Paraglide `messages/en.json`/`ja.json`; locale by `PARAGLIDE_LOCALE` cookie; `/about` prerendered English HTML switching language after hydration; `LocaleWatcher` sets `lang` client-side (#40). Design tokens/components: see `how-it-is-built`.
- PR screenshots go in PR artifacts, uploaded via `endfield-gh-token` (see `overview`; worked for #41, #42, #44, #45, #47). Older screenshots on main (`theme-*`, `kit3-*`, `listenbrainz-*`) stay unless Thomas asks.
- miina memory: one heavy thread at a time; boat boxes (`--no-env`, delete after, leave other people's alone) worked well for heavy work in #45, #47, #49.
- The Endfield App can't archive repos (needs Administration: write): archiving is Thomas's click.

## Possible small follow-ups (only if Thomas wants; none filed)
- Show "Paused: …" from Cider instead of falling back to ListenBrainz when paused (small change in `parseCider`).
- Now-playing widget: show a clear state quickly when `/api/nowplaying` 502s; look at its latency (Cider 5-20+ s live; 3 s timeout/cache in `cider.ts` + `nowplaying.ts`).
- On the home page with the `ja` cookie, the job title and "Currently in <location>" stay English (needs new Japanese copy: his call).
- A very long track title on a phone could push the home page a few pixels past the window (the phone fit is exact; a two-line title fits).
- Vite pin 8.3.1 (no recorded reason; 8.4.x exists): separate decision.
- `.gitignore:7` still lists `.wrangler` (harmless).

## Small known cruft (mention only if relevant)
- Resume link hidden (`cv:` commented in `personal.ts`) but `static/thomas-moore-resume.pdf` still published.
- `tsconfig.tsbuildinfo` (405 KB) is committed.
- Twitter link/icon is the old twitter.com bird; Apple Music link uses the old itunes.apple.com profile format; footer `uchuu.dev` 308s to www.uchuu.dev (all noted, none requested).
