# In progress / open (as of 2026-12-21)

PR #45 ("Add the busy/free calendar at /calendar", #14 phase a) MERGED by me on Thomas's go relayed by Main (m90484: "the fastmail envs have been added to cloudflare for prod + preview so it can merge now"): rebase-merged as c65dd23, 2 checks passed (head 0a3a1bb = 028a1e6 + an empty re-trigger commit). #14 stays OPEN (`Refs`, not Closes). Open PRs: none. Open issues: #14.
- Caveat at merge time: the PR PREVIEW (a named Worker Preview `previews/tm-busy-free-calendar-page`, created before Thomas added the secrets) still answered 503 "Calendar service is not configured" even after a rebuild (the code returns that only when FASTMAIL_USERNAME or FASTMAIL_APP_PASSWORD reaches the Worker empty). I judged it preview-specific (a preview takes its settings from Previews Base when first created; later Base changes probably don't reach an existing preview) and merged because Thomas said it can merge and the production secrets are set; production is the real test. If production ALSO says "not configured": tell Main + Thomas at once with the exact cause candidates: the secret names (exactly `FASTMAIL_USERNAME`, `FASTMAIL_APP_PASSWORD`, `FASTMAIL_CALENDAR_URL`, capitals) under the production Worker `tomouchuu`'s Variables and secrets (not only Previews Base), and that `cf deploy` re-applies bindings from `cloudflare.config.ts` (`bindings.secret()` names): possibly the deploy needs secrets set AFTER the first deploy that declares them (or a redeploy); a re-run of the production build (empty commit or dashboard retry) may be needed.

## RUNNING NOW: post-merge verification thread `mcp:cabf141a-82f4-4fa0-b8c1-100eeefc7458`
CI + production Workers Builds on main; live `/calendar` and `/api/calendar` (status, headers, key names, slot and all-day counts, programmatic privacy check: slots only have start/end/allDay/startDate/endDate; 400s on bad/huge ranges; 60 s cache timing); Playwright en/ja/light/dark: month grid, heading "Thomas' schedule"/"トーマスの予定", titles, timezone select, no console errors; comparison with the old `busy-calendar.uchuu.dev` (counts + key names + boolean equality of start/end sets only); cleanup of worktree `tm-a4f63aaf-c5b0672e14ccda4d` + local branch `tm/busy-free-calendar-page`; pull main; check/test (expects 208 tests in 30 files). PRIVACY: reports carry counts, key names and booleans only, never event content or times. First line will be CALENDAR LIVE OK / CALENDAR NOT CONFIGURED IN PRODUCTION / DEPLOY FAILED.
- When it reports: send Main ONE line (Main asked: "One line back when it's live"); if not configured: tell Main + Thomas the exact next step. Update notes (`how-it-is-built`: calendar module `src/lib/server/calendar/`, Effect + subpath-import rule (never the `effect` barrel: ~109 KiB gzip vs ~27), env names + `bindings.secret()` in `cloudflare.config.ts`, 60 s per-range cache (Effect `Cache`, failures not cached) + `Cache-Control: public, max-age=60`, rate limiter per-isolate best-effort, headers nosniff/Referrer-Policy/X-Frame-Options only on calendar routes (no site-wide CSP), tests 208 in 30 files, Worker upload +614 KiB (gzip +151 KiB), page `src/routes/calendar/` not prerendered, components `src/lib/components/calendar/`, `src/lib/queries/calendar.ts`; `overview`: pages line + history Dec 21 #45).
- HELD until Thomas says (Main: "Hold the busy-calendar archive and redirect steps until he says"): archiving uchuudev/busy-calendar (he said yes on 20 Dec), his redirect, closing busy-calendar #7 with a pointer to tomo.uchuu.dev/calendar, telling Yvonne via Main to drop the `calendar → uchuudev/busy-calendar` mapping, closing #14. Don't start them.
- NEXT (offer to Thomas after it's live; one at a time, miina is memory-constrained): (1) small PR: "Calendar" link next to About on the home page (en "Calendar", ja カレンダー; his wish: "once we've added the fastmail secrets then it could be nice alongside the about link": secrets are now added); (2) phase (b): read-only study of Effect's typed HTTP API (HttpApi/HttpApiClient, unstable subpaths in 4.1.x) to maybe replace Elysia + Eden, then one endpoint per PR after his OK.

## Not yet verified
- **The Cider PLAYING path live** (artwork from mzstatic.com, Apple Music links on title/artist/album): never exercised against the real service because Cider reported paused every time it was checked (the playing branch is covered by a fixture only). Thomas can confirm by playing something and looking at tomo.uchuu.dev; if the mapping is off, fix in `cider.ts` (`parseCider`). Ask once, lightly, if it comes up.

## Open / waiting
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in the Cloudflare dashboard (prod + Previews base-config): tidying only, Thomas's.
- Japanese strings (About + calendar) are my drafts; Thomas said the About "looks fine". A native read of the calendar strings (list in PR #45) is optional.
- Cider share link: if Thomas rotates it in Cider, update `CIDER_LINK_URL` in `src/routes/api/[...slugs]/cider.ts` (one constant).

## Facts
- Tests: 133 on main before #45, 208 in 30 files after; `bun run check` 0 errors + 2 known warnings. Old local branches (about 13 `tm/*`/`autonomous/*`) linger locally and on origin; harmless, delete on request. A stale gitignored `.svelte-kit/.svelte-check` cache reappears after renames: delete it if `check` reports errors about removed components.
- About bio lives in Paraglide `messages/en.json`/`ja.json`; locale by `PARAGLIDE_LOCALE` cookie; `/about` prerendered English HTML switching language after hydration; `LocaleWatcher` sets `lang` client-side (#40). Design tokens/components: see `how-it-is-built`.
- PR screenshots go in PR artifacts, uploaded via `endfield-gh-token` (see `overview`; worked for #41, #42, #44, #45). Older screenshots on main (`theme-*`, `kit3-*`, `listenbrainz-*`) stay unless Thomas asks.
- miina memory: one heavy thread at a time (overload on 18-19 Dec).
- Named Worker Previews: a preview created before secrets exist keeps answering without them; recreate (delete the preview in the dashboard so the next push recreates it from Previews Base) if a preview needs new secrets.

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
