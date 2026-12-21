# In progress / open (as of 2026-12-21, evening)

Open PRs in tomouchuu/tomouchuu: none. Main code head = `c65dd23` (PR #45, /calendar live); notes commits `[skip ci]` on top. 208 tests, check 0 errors + 2 known warnings. Open issues: #14 (about to close), #46 (new, planning: Effect API conversion).

## RUNNING: retiring busy-calendar (Thomas "Yes to both!", Main m91126/m91203, 21 Dec)
- DONE: busy-calendar PR #10 "Redirect to tomo.uchuu.dev/calendar and retire busy-calendar" MERGED by me as 3c02e72 (uchuudev/busy-calendar; checks: `check-and-build` on `boat-small` 27 s, Workers Builds preview 30 s). Perlica's PR #9 (20 Dec) had already moved busy-calendar's ci.yml to `boat-small`: I left the runner alone (no Blacksmith). The redirect: `src/hooks.server.ts` + `src/lib/redirect.ts`: every request → 301 `https://tomo.uchuu.dev/calendar` (fixed host via `new URL`, copies only `month` and `timezone`), `Cache-Control: public, max-age=86400`, runs before any Fastmail code; `csrf: { trustedOrigins: ['*'] }` in svelte.config.js so cross-site POSTs get the 301 not 403; 42 tests; README moved-notice. Known exception: Cloudflare serves static files first, so `/robots.txt` and old `/_app/*` still answer 200 (acceptable; deleting `static/robots.txt` would redirect it too). The thread ran its checks on miina (not Boat).
- RUNNING: thread `mcp:802f1f33-a25b-47c8-bdad-17bf62999b5f` (light, root): (1) polls until `https://busy-calendar.uchuu.dev/` answers 301 (≤12 min; Workers Builds deploys on merge) and checks `/`, `/?month=…&timezone=Asia/Tokyo` (→ `/calendar?month=2026-12&timezone=Asia%2FTokyo`), `/api/calendar?start&end` (→ plain `/calendar`), other paths, POST, the target 200, the Workers Builds check; if still the old page after 12 min it STOPS with "REDIRECT NOT LIVE" (then I tell Main/Thomas: retry the build in the dashboard: Workers & Pages → busy-calendar → Builds, or add a Redirect Rule `busy-calendar.uchuu.dev/*` → `https://tomo.uchuu.dev/calendar` 301); (2) only if all pass: as the App (`endfield-gh-token uchuudev/busy-calendar`) close busy-calendar issue #7 with a pointer, `gh repo archive uchuudev/busy-calendar --yes`, verify `isArchived`; if the App can't archive (403/404): STOP and report: then ask Thomas to archive it in GitHub (repo Settings → General → "Archive this repository"); (3) only if archived: comment + close tomouchuu/tomouchuu #14 (as the App).
- AFTER it reports: send Main one line per landing (redirect live; archived; #14 closed) and ask Main to have Yvonne drop the Endfield mapping `calendar → uchuudev/busy-calendar` (endfield `apps/core/src/features/autonomy/repos.ts`; mentions in `docs/uchuudev-migration.md`, `docs/ideas-to-issues.md`, autonomy README/brief, tests `autonomy.test.ts`, `calendar.test.ts`, `t3requests-demo.ts`; haha cost-study docs just mention the name). Remove the local busy-calendar worktree `/home/thomas/.t3/worktrees/calendar/tm-eb873dca-954ce83ba2f3c300` + local branch `tm/redirect-retire-busy-calendar` (a root thread from the "calendar" project, clean: only generated files were deleted). Update `overview`.
- #46 filed (my own, from Thomas's wish: planning/large): "Convert the personal site's API to Effect (evaluate replacing Elysia + Eden)": phase 0 read-only study first (HttpApi/HttpApiClient under `unstable` subpaths in Effect 4.1.x on Workers + SvelteKit 3, typed client for svelte-query, Schema, bundle delta vs Elysia+Eden, incremental vs big-bang, lighter alternative: Elysia/Eden + Effect handlers via a shared `effectHandler`), then one endpoint per PR. It's a planning issue: offer it to Thomas, don't start unasked... (autonomous backlog nudges: it's `planning`; the study is read-only and he explicitly wants Effect: OK to start the read-only study at a nudge, but no PRs without his OK on the approach).

## NEXT: home-page "Calendar" link (Thomas "Yes", Main m91126 item 2): NOT started (one heavy thread at a time; start once the retire thread is done)
Small worktree PR in tomouchuu/tomouchuu (swarm for light reading only; miina memory-constrained): link "Calendar" (en) / カレンダー (ja, Paraglide message) next to the About link on the home page in the Pastel style, same link treatment as About (view-transition-name interplay: the avatar transition is on the ring wrapper: don't disturb it; focus/hover), keep `/` non-scrolling at 1280x720, 1440x900, 1920x1080, 390x844 (the home page fits exactly: check no overflow, also in ja), tests (browser spec: link exists with href `/calendar`, ja label, a11y name), screenshots as a PR artifact via `endfield-gh-token tomouchuu/tomouchuu` (home en light/dark desktop + mobile, ja), `Refs tomouchuu/tomouchuu (no issue)`. NOT merged: Thomas reviews (visual change; "Thomas's OK" per Main), then merge, verification thread (CI, production deploy, live `/` link works → `/calendar`, no scroll, no console errors), cleanup, notes (`how-it-is-built` home layout; `overview` pages line: drop "not yet linked").

## Not yet verified
- **The Cider PLAYING path live** (artwork from mzstatic.com, Apple Music links on title/artist/album): never exercised against the real service because Cider reported paused every time it was checked (the playing branch is covered by a fixture only). Thomas can confirm by playing something and looking at tomo.uchuu.dev; if the mapping is off, fix in `cider.ts` (`parseCider`). Ask once, lightly, if it comes up.

## Open / waiting
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in the Cloudflare dashboard (prod + Previews base-config): tidying only, Thomas's.
- Japanese strings (About + calendar) are my drafts; Thomas said the About "looks fine". A native read of the calendar strings is optional.
- Cider share link: if Thomas rotates it in Cider, update `CIDER_LINK_URL` in `src/routes/api/[...slugs]/cider.ts` (one constant).

## Facts
- Tests: 208 in 30 files; `bun run check` 0 errors + 2 known warnings. Old local branches (about 13 `tm/*`/`autonomous/*`) linger locally and on origin; harmless, delete on request. A stale gitignored `.svelte-kit/.svelte-check` cache reappears after renames: delete it if `check` reports errors about removed components.
- About bio lives in Paraglide `messages/en.json`/`ja.json`; locale by `PARAGLIDE_LOCALE` cookie; `/about` prerendered English HTML switching language after hydration; `LocaleWatcher` sets `lang` client-side (#40). Design tokens/components: see `how-it-is-built`.
- PR screenshots go in PR artifacts, uploaded via `endfield-gh-token` (see `overview`; worked for #41, #42, #44, #45). Older screenshots on main (`theme-*`, `kit3-*`, `listenbrainz-*`) stay unless Thomas asks.
- miina memory: one heavy thread at a time (overload on 18-19 Dec).
- Named Worker Previews: a preview created before secrets exist keeps answering without them; production is the real test.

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
