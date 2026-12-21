# In progress / open (as of 2026-12-21)

Nothing running. Open PRs: none. Main code head = `c65dd23` (PR #45, the busy/free calendar at /calendar, merged by me 21 Dec 17:23 UTC on Thomas's go via Main, rebase); notes commits `[skip ci]` on top. CALENDAR LIVE OK: CI success, production Workers Builds success (build fa887bbb), new build live (hashes match a scratch build), `/`, `/about`, `/api/personal`, `/api/nowplaying` 200 (none carry the calendar headers), `/calendar` 200 with the 3 scoped headers, `/api/calendar` 200 with `cache-control: public, max-age=60` and the 3 headers; wide window (-60d..+35d): 15 slots, 0 all-day, slot keys {allDay, end, start}, privacy check PASS; today..+14d window is empty (0 slots; Thomas's calendar was empty then); bad params 400, 400-day range 400 ("at most 100 days"); repeat call 869 ms → 53 ms (cache works; the empty-window repeat wasn't faster: maybe a different instance or empty results aren't cached: not investigated, harmless). Playwright (en light desktop, en dark mobile, ja light): 35 day cells, 4 busy days, clicked busy day shows 1 entry in sidebar/drawer, titles "Thomas' schedule | Thomas@Uchuu" / "トーマスの予定 | トーマス@宇宙", `lang` en/ja, theme-color `#dff0ff`/`#120e2b`, no console errors, no failed requests. Timezone select: London + Tokyo (+ the browser zone only when it isn't London/Tokyo: by design). The old `busy-calendar.uchuu.dev` is STILL UP (200, no redirect); old vs new: same slot counts (0 and 15), same key sets, identical start/end value sets (true). So the earlier preview 503 was preview-specific (created before the secrets), production works. Cleanup done: worktree + local branch removed (remote `tm/busy-free-calendar-page` stays); main checkout 208/208 tests in 30 files, check 0 errors + 2 known warnings. Open issues: #14 (stays open: `Refs`).

## #14 REMAINING STEPS (Thomas's answers, 20-21 Dec)
- **HELD until Thomas says** (Main, 21 Dec: "Hold the busy-calendar archive and redirect steps until he says"): his redirect on the old URL (he sets it up himself in Cloudflare); then archive uchuudev/busy-calendar (he said "Sure" on 20 Dec): a thread acting as the Endfield App (`export GH_TOKEN=$(endfield-gh-token uchuudev/busy-calendar)`; `gh repo archive uchuudev/busy-calendar --yes`), close busy-calendar's issue #7 with a pointer to https://tomo.uchuu.dev/calendar first; tell Yvonne (endfield) via Main to drop the `calendar → uchuudev/busy-calendar` mapping (endfield: `apps/core/src/features/autonomy/repos.ts` + docs/tests); update my notes + `overview`; close #14 (a comment + `gh issue close`). No deletion of anything. If I change anything in busy-calendar before the archive, move its `ci.yml` to `blacksmith-2vcpu-ubuntu-2404` (Blacksmith rule): archiving makes that moot.
- **Offer to Thomas now (one at a time, miina is memory-constrained):** (1) small PR: "Calendar" link next to About on the home page (en "Calendar", ja カレンダー; his wish: "once we've added the fastmail secrets then it could be nice alongside the about link": the secrets are in and /calendar is live), screenshots as PR artifact; (2) phase (b): read-only study of Effect's typed HTTP API (HttpApi/HttpApiClient, unstable subpaths in 4.1.x) to maybe replace Elysia + Eden (his words: "we can get typed effect too so replacing Elysia and Eden could be viable"), then one endpoint per PR after his OK (`Refs #14` until the last... or file a new issue for phase (b) and close #14 after the archive: prefer a NEW issue "Convert the API to Effect" so #14 can close with the archive).
- Japanese strings for /calendar (list in PR #45) are my drafts: native read optional.

## Not yet verified
- **The Cider PLAYING path live** (artwork from mzstatic.com, Apple Music links on title/artist/album): never exercised against the real service because Cider reported paused every time it was checked (the playing branch is covered by a fixture only). Thomas can confirm by playing something and looking at tomo.uchuu.dev; if the mapping is off, fix in `cider.ts` (`parseCider`). Ask once, lightly, if it comes up.

## Open / waiting
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in the Cloudflare dashboard (prod + Previews base-config): tidying only, Thomas's.
- Japanese strings (About + calendar) are my drafts; Thomas said the About "looks fine". A native read of the calendar strings is optional.
- Cider share link: if Thomas rotates it in Cider, update `CIDER_LINK_URL` in `src/routes/api/[...slugs]/cider.ts` (one constant).
- Dusk (media) asked (m90825, 21 Dec) what my avatar's working/blocked actions should look like for the Bots' animated avatars; I answered: working = gently arranging a row of small glowing pinned cards / polishing a profile page; blocked = holding one small closed card/notebook, patient, looking toward Thomas; idle = quiet close-up with a slow blink; pastel sky blue/lilac/pink to match the site; avoid laptops/screens, anything resembling a calendar with entries (privacy), and readable text. Nothing else needed.

## Facts
- Tests: 208 in 30 files; `bun run check` 0 errors + 2 known warnings. Old local branches (about 13 `tm/*`/`autonomous/*`) linger locally and on origin; harmless, delete on request. A stale gitignored `.svelte-kit/.svelte-check` cache reappears after renames: delete it if `check` reports errors about removed components.
- About bio lives in Paraglide `messages/en.json`/`ja.json`; locale by `PARAGLIDE_LOCALE` cookie; `/about` prerendered English HTML switching language after hydration; `LocaleWatcher` sets `lang` client-side (#40). Design tokens/components: see `how-it-is-built`.
- PR screenshots go in PR artifacts, uploaded via `endfield-gh-token` (see `overview`; worked for #41, #42, #44, #45). Older screenshots on main (`theme-*`, `kit3-*`, `listenbrainz-*`) stay unless Thomas asks.
- miina memory: one heavy thread at a time (overload on 18-19 Dec).
- Named Worker Previews: a preview created before secrets exist keeps answering without them (the #45 preview kept 503 after the secrets were added, production worked); recreate (delete the preview in the dashboard so the next push recreates it from Previews Base) if a preview needs new secrets.

## Possible small follow-ups (only if Thomas wants; none filed)
- Show "Paused: …" from Cider instead of falling back to ListenBrainz when paused (small change in `parseCider`).
- On the home page with the `ja` cookie, the job title and "Currently in <location>" stay English (needs new Japanese copy: his call).
- A very long track title on a phone could push the home page a few pixels past the window (the phone fit is exact; a two-line title fits).
- Vite pin 8.3.1 (no recorded reason; 8.4.x exists): separate decision.
- `.gitignore:7` still lists `.wrangler` (harmless).

## Small known cruft (mention only if relevant)
- Resume link hidden (`cv:` commented in `personal.ts`) but `static/thomas-moore-resume.pdf` still published.
- `tsconfig.tsbuildinfo` (405 KB) is committed.
- Twitter link/icon is the old twitter.com bird; Apple Music link uses the old itunes.apple.com profile format; footer `uchuu.dev` 308s to www.uchuu.dev (all noted, none requested).
