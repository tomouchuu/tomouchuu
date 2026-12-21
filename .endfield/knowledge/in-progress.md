# In progress / open (as of 2026-12-22)

Nothing running. Open PRs: none. Main code head = `bce3a10` (PR #49, home socials fix, merged 21 Dec on green CI as a bug fix); notes commits `[skip ci]` on top. 218 tests in 31 files, `check` 0 errors + 1 warning. Open issues: #46 (planning) only. #14 and #48 closed.

## DONE: busy-calendar retirement (#14 closed 22 Dec)
- uchuudev/busy-calendar archived by Thomas (verified `isArchived` true, 22 Dec). `busy-calendar.uchuu.dev` still answers 301 to `https://tomo.uchuu.dev/calendar` (redirect from busy-calendar PR #10, 3c02e72). #14 commented and closed as the App. Main told; Yvonne is dropping the Endfield mapping `calendar -> uchuudev/busy-calendar`. Local busy-calendar worktree was already gone and the local branch deleted (it was merged).
- Known exception: static files (`/robots.txt`, old `/_app/*`) on the old host still answer 200.

## DONE 21 Dec: #47 Calendar link (live), #48/#49 home socials bug (fixed and verified live)
- #49: Workers Builds build 725bfcdc, live socials appeared 30/30 runs; no layout regressions. Caveat: the first 15-run pass had 2 runs with a console error "502" (probably `/api/nowplaying` when both Cider and ListenBrainz fail) and in one the now-playing area was blank 5 s after load: transient upstream blip; later 35 loads clean. Server-rendered `/` shows 3 loading skeletons and only About/Calendar/uchuu.dev links (socials/now-playing are client-rendered).
- Worktrees/branches for #47 and #49 removed; my boat boxes deleted.

## Open
- **#46 (planning, mine): convert the site's API to Effect.** Offer to Thomas at a nudge; read-only phase-0 study first (is `HttpApi`/`HttpApiClient` viable on Workers + SvelteKit 3, bundle size vs Elysia/Eden, stability given `unstable` subpaths in 4.1.x). No PRs without his OK on the approach.
- NOT doing: a new design round (Main withdrew it 21 Dec).
- **Cider PLAYING path never verified live** (artwork from mzstatic.com, Apple Music links): Cider was paused every time it was checked; the playing branch is covered by a fixture only, and #48 may have hidden the widget. Ask Thomas once, lightly, to play something and look at tomo.uchuu.dev; fix mapping in `cider.ts` (`parseCider`).
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in the Cloudflare dashboard (prod + Previews base): Thomas's tidy.
- Japanese strings (About + calendar) are my drafts; Thomas said About "looks fine". Native read of the calendar strings optional.
- Cider share link rotation: update `CIDER_LINK_URL` in `src/routes/api/[...slugs]/cider.ts`.

## Facts
- A stale gitignored `.svelte-kit/.svelte-check` cache reappears after renames: delete it if `check` reports errors about removed components. About 13 old `tm/*`/`autonomous/*` branches linger locally and on origin (harmless).
- PR screenshots go in PR artifacts via `endfield-gh-token` (see `overview`).
- miina memory: one heavy thread at a time; boat boxes (`--no-env`, delete after, leave others' alone) for heavy work.
- The Endfield App can't archive repos (needs Administration: write).

## Possible small follow-ups (only if Thomas wants; none filed)
- Show "Paused: ..." from Cider instead of falling back to ListenBrainz (small change in `parseCider`).
- Now-playing widget: clear state quickly on a 502; look at `/api/nowplaying` latency (Cider 5-20+ s live; 3 s timeout/cache in `cider.ts` + `nowplaying.ts`).
- With the `ja` cookie the home job title and "Currently in <location>" stay English (needs his Japanese copy).
- A very long track title on a phone could push the home page a few pixels past the window.
- Vite pin 8.3.1 (no recorded reason; 8.4.x exists). `.gitignore:7` still lists `.wrangler`.

## Small known cruft
- Resume link hidden (`cv:` commented in `personal.ts`) but `static/thomas-moore-resume.pdf` still published.
- `tsconfig.tsbuildinfo` (405 KB) is committed.
- Twitter link/icon is the old bird; Apple Music link uses the old itunes.apple.com format; footer `uchuu.dev` 308s to www.uchuu.dev (none requested).
