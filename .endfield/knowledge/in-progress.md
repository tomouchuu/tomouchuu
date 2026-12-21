# In progress / open (as of 2026-12-21, evening)

Main code head = `d59d61e` (PR #47, Calendar link, merged 21 Dec 18:14 UTC, rebase); notes commits `[skip ci]` on top. DEPLOY OK (CI success, Workers Builds build adce159f, live serves the new build, `/`, `/about`, `/calendar`, `/api/personal` 200; link "Calendar"/カレンダー next to About, Tab order About → Calendar, one row at 390x844, scrollHeight == innerHeight at 1440x900/390x844 en+ja light+dark, clicking lands on `/calendar` with the right titles, no console errors). Cleanup done (worktree + local branch removed; only the main worktree; the boat box deleted; a second boat box `bx_yrf7jncc` created 18:21 UTC is NOT mine: left alone). 210 tests in 30 files, check 0 errors + 2 known warnings. Open issues: #14 (waiting on the archive), #46 (planning), #48 (bug, being fixed). Open PRs: none yet.

## RUNNING: BUG #48: live home page intermittently missing the socials and now-playing links
Found by the #47 post-merge check: on the LIVE `/`, ~half the time (4 of 6 samples, light/dark, desktop/mobile) only 3 links render (About, Calendar, uchuu.dev): the 11 social links and the now-playing links are missing, no console errors, `/api/personal` is 200 with the contacts. Not caused by #47 (predates it; unknown which release introduced it: #38/#41/#44/#47 history to check). Suspect: the long-standing `state_referenced_locally` warning at `src/lib/components/socials/index.svelte:~90` (captures the initial `socials` value, which is undefined until the personal query resolves), possibly a hydration/cache hand-off race. NOT verified: the thread must reproduce first.
- Filed #48 (autonomous, small) and started thread `mcp:05312707-609c-496a-ad2e-676604ef005a` (worktree, swarm for light reading; heavy work on a boat box or one command at a time): reproduce on prod read-only (~10 runs) + local prod build, root-cause (git history), fix reactively (`$derived`), regression browser specs that FAIL before the fix, keep `/` non-scrolling + avatar transition + Calendar link, PR "Fix the home page rendering without the social links" with `Closes #48`, also run the 10-run reproduction on the PR preview URL; NOT merged by the thread.
- This is a BUG FIX: merges on green CI per Thomas's rule (Main's relay): when the thread reports and both checks are green AND its preview reproduction shows 0 failures, pr_merge (rebase) WITHOUT waiting for Thomas, then a verification thread repeating the 10-run live check (must be 0/10 missing links), cleanup, notes, and tell Main + Thomas (my chat) in one line (it's user-visible on his homepage: he should know). If the preview still fails: don't merge; report.
- Tell Main/Thomas now: found a real homepage bug; fixing it.

## #14 / busy-calendar retirement: REDIRECT LIVE, ARCHIVE WAITING ON THOMAS (21 Dec)
- DONE: uchuudev/busy-calendar PR #10 merged by me (3c02e72): `busy-calendar.uchuu.dev` answers 301 → `https://tomo.uchuu.dev/calendar` on every path incl. POST (month/timezone copied; `/api/calendar?...` → plain `/calendar`), `Cache-Control: public, max-age=86400`; Workers Builds + CI (`boat-small`) green; target 200. Known exception: static files (`/robots.txt`, old `/_app/*`) still answer 200. busy-calendar issue #7 closed with a pointer.
- BLOCKED: the Endfield App can't archive repos (needs Administration: write on uchuudev/busy-calendar). Main (re-m91384) asked Thomas to archive it by hand: GitHub → uchuudev/busy-calendar → Settings → General → Danger Zone → "Archive this repository". Main will tell me when it's done.
- WHEN archived: verify `isArchived` (read-only, App token), then comment + close tomouchuu/tomouchuu #14 as the App ("Done. The busy/free page lives at https://tomo.uchuu.dev/calendar (#45, Effect server code, en/ja, Pastel design); the old busy-calendar.uchuu.dev redirects there (uchuudev/busy-calendar#10) and the repository is archived. Converting the rest of the API to Effect is tracked in #46."); tell Main so Yvonne drops the Endfield mapping `calendar → uchuudev/busy-calendar` (`apps/core/src/features/autonomy/repos.ts`; docs/tests mention it); remove my local busy-calendar worktree `/home/thomas/.t3/worktrees/calendar/tm-eb873dca-954ce83ba2f3c300` + local branch `tm/redirect-retire-busy-calendar`; update `overview` (drop "retiring", add "archived").
- #46 (planning, mine): Effect conversion; offer to Thomas, read-only study first (phase 0), no PRs without his OK on the approach. Not started.
- NOT doing: a new design round (Main's stale note, withdrawn 21 Dec): Fable Editorial/Terminal and Astra Pastel stay discarded.

## To update in notes after the #48 fix lands
`how-it-is-built` (home layout: two links About + Calendar; the socials fix; tests count), `overview` (pages line: `/calendar` is linked from the home page next to About; history Dec 21 #47 + #48).

## Not yet verified
- **The Cider PLAYING path live** (artwork from mzstatic.com, Apple Music links on title/artist/album): never exercised against the real service because Cider reported paused every time it was checked (the playing branch is covered by a fixture only). Thomas can confirm by playing something and looking at tomo.uchuu.dev; if the mapping is off, fix in `cider.ts` (`parseCider`). Ask once, lightly, if it comes up. (Note: the #48 symptom also hides now-playing links on the live page: it may have masked this.)

## Open / waiting
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in the Cloudflare dashboard (prod + Previews base-config): tidying only, Thomas's.
- Japanese strings (About + calendar) are my drafts; Thomas said the About "looks fine". A native read of the calendar strings is optional.
- Cider share link: if Thomas rotates it in Cider, update `CIDER_LINK_URL` in `src/routes/api/[...slugs]/cider.ts` (one constant).

## Facts
- Tests: 210 in 30 files on main; `bun run check` 0 errors + 2 known warnings. Old local branches (about 13 `tm/*`/`autonomous/*`) linger locally and on origin; harmless, delete on request. A stale gitignored `.svelte-kit/.svelte-check` cache reappears after renames: delete it if `check` reports errors about removed components.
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
