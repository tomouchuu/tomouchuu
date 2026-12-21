# In progress / open (as of 2026-12-21, evening)

Main code head = `c65dd23` (PR #45, /calendar live); notes commits `[skip ci]` on top. 208 tests on main (210 on #47), check 0 errors + 2 known warnings. Open issues: #14 (waiting on the archive), #46 (planning: Effect API conversion). Open PR: #47.

## AWAITING THOMAS: PR #47 "Add a Calendar link next to About on the home page"
https://github.com/tomouchuu/tomouchuu/pull/47, branch `tm/home-calendar-link` (head bdd36e0), thread `mcp:bc52b261-9f50-4076-a128-d6103d575a9a`, worktree `/home/thomas/.t3/worktrees/personal/tm-6e42029d-7e4ced5224aa40df`. `Refs tomouchuu/tomouchuu (no issue)`. CI + Workers Builds passed; preview https://c857f69f-tomouchuu.tomouchuu.workers.dev (home has the `/calendar` link with the same classes as About; `/calendar` 200); `screenshots` artifact published (as the Endfield App); local: check 0 errors + 2 known warnings, 210 tests, build + deploy dry-run pass. Page fit: all 16 size/theme/language combinations don't scroll (720/720, 900/900, 1080/1080, 844/844; the two links stay on one row at 390x844; numbers measured on the dev server on the boat box, not on the preview URL). NOT merged: visual change, wait for Thomas's "merge it" (Main: "Thomas's OK"). Boat box deleted; worktree clean.
- After "merge it": pr_merge (rebase), verification thread (CI, production Workers Builds, live `/` shows the Calendar link → `/calendar` 200, `/` doesn't scroll at 1440x900 and 390x844 en+ja, no console errors, asset hashes new), remove worktree + local branch `tm/home-calendar-link`, pull main, update notes (`how-it-is-built` home layout: two links About + Calendar; `overview` pages line: drop "not yet linked"; tests 210).
- Tell Thomas in my chat (done) and Main one line.

## #14 / busy-calendar retirement: REDIRECT LIVE, ARCHIVE WAITING ON THOMAS (21 Dec)
- DONE: uchuudev/busy-calendar PR #10 merged by me (3c02e72): `busy-calendar.uchuu.dev` answers 301 → `https://tomo.uchuu.dev/calendar` on every path incl. POST (month/timezone copied; `/api/calendar?...` → plain `/calendar`), `Cache-Control: public, max-age=86400`; Workers Builds + CI (`boat-small`, Perlica's PR #9 had already moved it; I left the runner alone) green; the target `/calendar` 200. Known exception: static files (`/robots.txt`, old `/_app/*`) still answer 200. busy-calendar issue #7 closed with a pointer. No other open issues/PRs there.
- BLOCKED: the Endfield App can't archive repos (GraphQL "Resource not accessible by integration (archiveRepository)", REST PATCH 403: needs Administration: write on uchuudev/busy-calendar). Main (re-m91384) asked Thomas to archive it by hand: GitHub → uchuudev/busy-calendar → Settings → General → Danger Zone → "Archive this repository" (Main prefers that over granting the App admin). Main will tell me when it's done.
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
- Tests: 208 in 30 files on main; `bun run check` 0 errors + 2 known warnings. Old local branches (about 13 `tm/*`/`autonomous/*`) linger locally and on origin; harmless, delete on request. A stale gitignored `.svelte-kit/.svelte-check` cache reappears after renames: delete it if `check` reports errors about removed components.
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
