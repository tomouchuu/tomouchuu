# In progress / open (as of 2026-12-21)

Main code head = `b1ccb96` (PR #44, Pastel redesign); notes commits `[skip ci]` on top. 133 tests on main, check 0 errors + 2 known warnings. Open issues: #14. Open PR: #45 (draft).

## RUNNING NOW: #45 go-live (Thomas via Main, m90484, 21 Dec): "the fastmail envs have been added to cloudflare for prod + preview so it can merge now"
Main's instruction: check #45's preview `/calendar` loads the busy/free data (not the "not configured" state), mark ready, merge on green, then check the live `/calendar`; HOLD the busy-calendar archive and redirect steps until Thomas says; one line back to Main when it's live.
- Step 1 (running): message sent to the #45 thread `mcp:a0cb2e37-adca-4b64-9f03-6bb1232cf5b4` (worktree `/home/thomas/.t3/worktrees/personal/tm-a4f63aaf-c5b0672e14ccda4d`, branch `tm/busy-free-calendar-page`, head 028a1e6): check the preview API (small range) returns slots with ONLY the allowed keys (start, end, allDay, startDate, endDate; privacy check programmatic, no real event content in any report), re-trigger the preview with an empty commit if it still says "not configured" (the preview Worker version may predate the secrets), then mark ready as the App (`gh pr ready 45`) if it works, re-read checks, report mergeable/behind-ahead. It does NOT merge.
- Step 2 (me): when it reports OK and checks are green: pr_merge #45 (rebase). If the preview still fails after the re-trigger: tell Main/Thomas the exact error (likely a secret name/value or Previews Base vs production secrets) and DON'T merge.
- Step 3: root verification thread: CI, production Workers Builds, live `https://tomo.uchuu.dev/calendar` 200 and `/api/calendar?start&end` small range: status, headers, key names, slot count, ONLY allowed keys (no titles/details), en/ja page titles ("Thomas' schedule | Thomas@Uchuu", "トーマスの予定 | トーマス@宇宙"), theme, no console errors, headers only on the calendar routes (home has none), asset hashes new; compare with the old busy-calendar page for the same month if both are up (counts only, not content); remove worktree `tm-a4f63aaf-c5b0672e14ccda4d` + local branch `tm/busy-free-calendar-page`; pull main; check/test (expect 208 tests).
- Step 4: one line to Main when live. Update notes (`how-it-is-built`: calendar module `src/lib/server/calendar/`, Effect + subpath-import rule, env names, `bindings.secret()` in `cloudflare.config.ts`, 60 s cache + Cache-Control, rate limiter per-isolate, tests 208 in 30 files, size delta; `overview`: pages line + history Dec 21 #45; keep #14 open).
- HELD until Thomas says (Main: "Hold the busy-calendar archive and redirect steps until he says"): archiving uchuudev/busy-calendar (he said yes on 20 Dec but wants to say when), his redirect, closing busy-calendar #7 with a pointer, telling Yvonne via Main to drop the `calendar → uchuudev/busy-calendar` mapping, closing #14. After #45 is live, the NEXT possible small PRs (ask/offer, don't pile on): the "Calendar" link next to About on the home page (en "Calendar", ja カレンダー; Thomas: "once we've added the fastmail secrets then it could be nice alongside the about link": the secrets are now added, so offer it), and the phase (b) read-only study of Effect's typed HTTP API replacing Elysia + Eden.

## Details of PR #45 (for reference)
https://github.com/tomouchuu/tomouchuu/pull/45 `Refs #14`. Server code `src/lib/server/calendar/` (CalDAV + Effect pilot ported, 60 s per-range cache via Effect `Cache` with failures not cached, header helper, barrel; rate limiter kept: per-isolate best effort); Elysia plugin `src/routes/api/[...slugs]/calendar.ts` (`GET /api/calendar?start&end`, `Cache-Control: public, max-age=60`); env via Kit 3 `src/env.ts` + `$app/env/private`, all optional; `cloudflare.config.ts` declares the three secret names with `bindings.secret()`; page `src/routes/calendar/` (not prerendered), 5 components in `src/lib/components/calendar/`, helpers `src/lib/calendar/`, query `src/lib/queries/calendar.ts`; headers `nosniff`, `Referrer-Policy`, `X-Frame-Options: DENY` ONLY on `/calendar` and `/api/calendar` (no site-wide CSP, deliberate); docs in `web-readme.md`, one `AGENTS.md` line (import Effect by subpath). Gotchas: Eden turns date-like strings into `Date` (query converts back); with `aot: false` Elysia's error hook for bad query params only runs when scoped on the parent app (path check keeps 422 elsewhere); `@effect/vitest` pinned 4.1.7 (4.2.1 wants effect 4.2.1), its `assert` doesn't count for `requireAssertions` (tests use `expect`). Deps: `effect` 4.1.7 exact, `@effect/vitest` 4.1.7, `ical.js` 2.2.1, `fast-xml-parser` 5.12.1. Worker upload 1729.47 → 2344.05 KiB (gzip 387.98 → 539.16). Japanese strings (my draft, native read wanted): カレンダー, トーマスの予定, 表示するタイムゾーン：, ロンドン / 東京, カレンダーを読み込んでいます…, カレンダーを読み込めませんでした。, もう一度試す, 前の月 / 次の月, 予定あり, {date}、予定あり, 終日, この日は予定がありません。, 日付を選ぶと、空き状況を確認できます, {date}の空き状況, 空き状況を閉じる.
- Rule reminders: privacy (only busy/free; reports carry counts and key names only, never event content); no secret values anywhere; screenshots only as PR artifacts; one heavy thread at a time on miina.

## Not yet verified
- **The Cider PLAYING path live** (artwork from mzstatic.com, Apple Music links on title/artist/album): never exercised against the real service because Cider reported paused every time it was checked (the playing branch is covered by a fixture only). Thomas can confirm by playing something and looking at tomo.uchuu.dev; if the mapping is off, fix in `cider.ts` (`parseCider`). Ask once, lightly, if it comes up.

## Open / waiting
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in the Cloudflare dashboard (prod + Previews base-config): tidying only, Thomas's.
- Japanese About text is my draft; Thomas said "looks fine". A native read by someone else is optional.
- Cider share link: if Thomas rotates it in Cider, update `CIDER_LINK_URL` in `src/routes/api/[...slugs]/cider.ts` (one constant).

## Facts
- Tests: 133 on main in 23 files (208 in 30 files on #45); `bun run check` 0 errors + 2 known warnings. Old local branches (about 13 `tm/*`/`autonomous/*`) linger locally and on origin; harmless, delete on request. A stale gitignored `.svelte-kit/.svelte-check` cache reappears after renames: delete it if `check` reports errors about removed components.
- About bio lives in Paraglide `messages/en.json`/`ja.json`; locale by `PARAGLIDE_LOCALE` cookie; `/about` prerendered English HTML switching language after hydration; `LocaleWatcher` sets `lang` client-side (#40). Design tokens/components: see `how-it-is-built`.
- PR screenshots go in PR artifacts, uploaded via `endfield-gh-token` (see `overview`; worked for #41, #42, #44, #45). Older screenshots on main (`theme-*`, `kit3-*`, `listenbrainz-*`) stay unless Thomas asks.
- miina memory: one heavy thread at a time (overload on 18-19 Dec).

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
