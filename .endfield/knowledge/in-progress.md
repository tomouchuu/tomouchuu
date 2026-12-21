# In progress / open (as of 2026-12-21, evening)

PR #47 ("Add a Calendar link next to About on the home page") MERGED by me on Thomas's "All good to merge!": rebase-merged as d59d61e, 2 checks passed. Open PRs: none. Open issues: #14 (waiting on the archive), #46 (planning: Effect API conversion).

## RUNNING: post-merge verification thread `mcp:68b48bb8-13c1-4118-adbe-074b730c5814` for #47
CI + production Workers Builds on main; live `/`, `/about`, `/calendar`, `/api/personal` 200; Playwright (one context at a time): home link "Calendar" / カレンダー with href `/calendar` next to About, Tab order About → Calendar, `scrollHeight <= innerHeight` at 1440x900 and 390x844 (light/dark/ja), links on one row on the phone, no console errors, clicking it lands on `/calendar` with title "Thomas' schedule | Thomas@Uchuu" (ja "トーマスの予定 | トーマス@宇宙"); removes worktree `tm-6e42029d-7e4ced5224aa40df` + local branch `tm/home-calendar-link`; pulls main; check/test (expects 210 tests). Reports DEPLOY OK/FAILED. If fine: update notes only: `how-it-is-built` (home layout: two links About + Calendar; tests 210), `overview` (pages line: `/calendar` is linked from the home page next to About; history Dec 21 #47), and send Main one line ("Calendar link is live"). If it failed: tell Main + Thomas at once, fix or revert.

## #14 / busy-calendar retirement: REDIRECT LIVE, ARCHIVE WAITING ON THOMAS (21 Dec)
- DONE: uchuudev/busy-calendar PR #10 merged by me (3c02e72): `busy-calendar.uchuu.dev` answers 301 → `https://tomo.uchuu.dev/calendar` on every path incl. POST (month/timezone copied; `/api/calendar?...` → plain `/calendar`), `Cache-Control: public, max-age=86400`; Workers Builds + CI (`boat-small`, Perlica's PR #9 had already moved it; I left the runner alone) green; the target `/calendar` 200. Known exception: static files (`/robots.txt`, old `/_app/*`) still answer 200. busy-calendar issue #7 closed with a pointer. No other open issues/PRs there.
- BLOCKED: the Endfield App can't archive repos (GraphQL "Resource not accessible by integration (archiveRepository)", REST PATCH 403: needs Administration: write on uchuudev/busy-calendar). Main (re-m91384) asked Thomas to archive it by hand: GitHub → uchuudev/busy-calendar → Settings → General → Danger Zone → "Archive this repository". Main will tell me when it's done.
- WHEN Thomas/Main says it's archived: verify `isArchived` (read-only, App token), then: comment + close tomouchuu/tomouchuu #14 as the App (text: "Done. The busy/free page lives at https://tomo.uchuu.dev/calendar (#45, Effect server code, en/ja, Pastel design); the old busy-calendar.uchuu.dev redirects there (uchuudev/busy-calendar#10) and the repository is archived. Converting the rest of the API to Effect is tracked in #46."); tell Main so Yvonne drops the Endfield mapping `calendar → uchuudev/busy-calendar` (`apps/core/src/features/autonomy/repos.ts`; mentions in docs/tests); remove my local busy-calendar worktree `/home/thomas/.t3/worktrees/calendar/tm-eb873dca-954ce83ba2f3c300` + local branch `tm/redirect-retire-busy-calendar` (clean; root thread from the "calendar" project); update `overview` (drop "retiring", add "archived").
- #46 (planning, mine): Effect conversion; offer to Thomas, read-only study first (phase 0), no PRs without his OK on the approach. Not started.
- NOT doing: a new design round (Main's stale note, withdrawn 21 Dec, m91352): Fable Editorial/Terminal and Astra Pastel stay discarded.

## Not yet verified
- **The Cider PLAYING path live** (artwork from mzstatic.com, Apple Music links on title/artist/album): never exercised against the real service because Cider reported paused every time it was checked (the playing branch is covered by a fixture only). Thomas can confirm by playing something and looking at tomo.uchuu.dev; if the mapping is off, fix in `cider.ts` (`parseCider`). Ask once, lightly, if it comes up.

## Open / waiting
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in the Cloudflare dashboard (prod + Previews base-config): tidying only, Thomas's.
- Japanese strings (About + calendar) are my drafts; Thomas said the About "looks fine". A native read of the calendar strings is optional.
- Cider share link: if Thomas rotates it in Cider, update `CIDER_LINK_URL` in `src/routes/api/[...slugs]/cider.ts` (one constant).

## Facts
- Tests: 208 on main before #47, 210 after, `bun run check` 0 errors + 2 known warnings. Old local branches (about 13 `tm/*`/`autonomous/*`) linger locally and on origin; harmless, delete on request. A stale gitignored `.svelte-kit/.svelte-check` cache reappears after renames: delete it if `check` reports errors about removed components.
- About bio lives in Paraglide `messages/en.json`/`ja.json`; locale by `PARAGLIDE_LOCALE` cookie; `/about` prerendered English HTML switching language after hydration; `LocaleWatcher` sets `lang` client-side (#40). Design tokens/components: see `how-it-is-built`.
- PR screenshots go in PR artifacts, uploaded via `endfield-gh-token` (see `overview`; worked for #41, #42, #44, #45, #47). Older screenshots on main (`theme-*`, `kit3-*`, `listenbrainz-*`) stay unless Thomas asks.
- miina memory: one heavy thread at a time (overload on 18-19 Dec); boat boxes worked well for heavy work in #45 and #47.
- Named Worker Previews: a preview created before secrets exist keeps answering without them; production is the real test.
- The Endfield App can't archive repos (needs Administration: write): archiving is Thomas's click.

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
