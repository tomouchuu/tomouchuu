# In progress / open (as of 2026-12-22)

Nothing running. Open PRs: none. Main code head = `bce3a10` (PR #49, home socials fix, merged 21 Dec on green CI as a bug fix); notes commits `[skip ci]` on top. 218 tests in 31 files, `check` 0 errors + 1 warning. Open issues: #46 (planning) only. #14 and #48 closed.

## DONE: busy-calendar retirement (#14 closed 22 Dec)
- uchuudev/busy-calendar archived by Thomas (verified `isArchived` true, 22 Dec). `busy-calendar.uchuu.dev` still answers 301 to `https://tomo.uchuu.dev/calendar` (redirect from busy-calendar PR #10, 3c02e72). #14 commented and closed as the App. Main told; Yvonne is dropping the Endfield mapping `calendar -> uchuudev/busy-calendar`. Local busy-calendar worktree was already gone and the local branch deleted (it was merged).
- Known exception: static files (`/robots.txt`, old `/_app/*`) on the old host still answer 200.

## DONE 21 Dec: #47 Calendar link (live), #48/#49 home socials bug (fixed and verified live)
- #49: Workers Builds build 725bfcdc, live socials appeared 30/30 runs; no layout regressions. Caveat: the first 15-run pass had 2 runs with a console error "502" (probably `/api/nowplaying` when both Cider and ListenBrainz fail) and in one the now-playing area was blank 5 s after load: transient upstream blip; later 35 loads clean. Server-rendered `/` shows 3 loading skeletons and only About/Calendar/uchuu.dev links (socials/now-playing are client-rendered).
- Worktrees/branches for #47 and #49 removed; my boat boxes deleted.

## #46 (planning, mine): phase-0 study DONE 22 Dec (report only, no PR); waiting on Thomas's decision
Recommendation from the study: **stay on Elysia for now.**
- Works on Workers: in effect 4.1.7 `effect/http` + `effect/http-api` ship inside `effect` (no `@effect/platform`); `HttpRouter.toWebHandler` gives `(Request) => Response`, so `+server.ts` stays a one-line fallback. Ran in local workerd with and without `nodejs_compat`.
- Size (min, gzip): Elysia `/personal` 105 KiB vs HttpApi 100 KiB; full migration makes the Worker about 19 KiB gzip smaller; one route at a time doubles the API part (207 KiB) until Elysia is gone, so it must be ONE PR. Browser: Eden 3.4 KiB vs `HttpApiClient`+`FetchHttpClient` 65 KiB (+61 KiB) vs plain `fetch`+`Schema.decode` 37 KiB.
- Stability: every HttpApi/HttpRouter/HttpClient module is `@stability unstable` (may break in minors); 18 stable 4.x releases in 11 weeks, 16 touched http/http-api. `@effect/vitest` 4.2.1 needs effect 4.2.1 (currently pinned 4.1.7).
- Client: HttpApiClient keeps types and drops Eden's quirks (Date conversion, `{data:null,error}`), but needs `Effect.runPromise` glue per svelte-query queryFn.
- Migration: roughly 1-1.5k lines, ~20 files, one PR (4 groups: personal, nowplaying, listenbrainz/latest, calendar; ~1.1k lines of route specs rewired). Risks: error contract (HttpApi defaults to 400 `HttpApiDecodeError`, not our `{error}` bodies/422/400/502/503), `Cache-Control` headers need middleware, keep the calendar privacy test. Privacy headers live in `hooks.server.ts`, so low risk.
- Decisions for Thomas if he wants it: (1) OK with unstable APIs pinned exactly, or wait for stable? (2) full migration with typed client (+61 KiB browser) or server-only with `fetch`+Schema (+37 KiB)? (3) single PR? (4) keep the `{error}` contract exactly? (5) bump to effect 4.2.x first?
- Study spike files in `/tmp/efx-spike/` and `/tmp/efx-rel/` on miina (safe to delete). Do not start a migration PR without Thomas's OK. Tell Thomas the study result once, then leave #46 open.

## Open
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
