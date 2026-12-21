# In progress / open (as of 2026-12-21)

Open PRs in tomouchuu/tomouchuu: none. Main code head = `c65dd23` (PR #45, /calendar live); notes commits `[skip ci]` on top. 208 tests, check 0 errors + 2 known warnings. Open issues: #14.

## RUNNING: retire busy-calendar + home-page Calendar link (Thomas: "Yes to both!", via Main m91126, 21 Dec)
Main's ask: (1) retire busy-calendar: redirect the old page to tomo.uchuu.dev/calendar, archive uchuudev/busy-calendar, close #14; if Thomas's Cloudflare/GitHub access is needed tell Main exactly what to click; after the archive tell Yvonne (via Main) to drop the Endfield `calendar → uchuudev/busy-calendar` mapping; (2) add a small "Calendar" link next to About on the home page (visual: screenshots in a PR artifact; PR waits for Thomas's OK); one line back to Main as each lands.
- **My plan for the redirect (needs NO Cloudflare access from Thomas):** do it in the busy-calendar repo's own code so the deployed Worker keeps redirecting after the archive. Thread `mcp:b2793688-03c9-4c49-962d-8921fa12ee8c` (T3 project "calendar", worktree of uchuudev/busy-calendar, launched 21 Dec): PR "Redirect to tomo.uchuu.dev/calendar and retire busy-calendar": every request → `301` to `https://tomo.uchuu.dev/calendar` + copied `month` and `timezone` query params only (fixed host, no open redirect), `Cache-Control: public, max-age=86400`, before any Fastmail code; tests; README notice "Moved…, archived"; `ci.yml` `runs-on: blacksmith-2vcpu-ubuntu-2404` (Blacksmith rule: GitHub-hosted runners in uchuudev are blocked); opened as the Endfield App (`endfield-gh-token uchuudev/busy-calendar`); NOT merged by the thread.
- **Sequence after the thread reports:** (a) check CI (Blacksmith) + any Workers Builds check; pr_merge (rebase or the repo's choice) on green: Thomas asked for this retirement, so I merge without a further go; (b) verify the live redirect with a small read-only root thread: `curl -sI https://busy-calendar.uchuu.dev/` and `/?month=2026-12&timezone=Asia/Tokyo` and `/api/calendar?start=..&end=..` → 301 with the right Location; confirm Workers Builds deployed (if the old URL still serves the old page after ~10 min: the dashboard deploy didn't run: tell Main exactly: Thomas opens Workers & Pages → busy-calendar → Deployments/Builds and retries the build, or adds a Redirect Rule `busy-calendar.uchuu.dev/*` → `https://tomo.uchuu.dev/calendar` 301 in the zone's Rules); (c) THEN archive: thread acting as the App: close busy-calendar issue #7 with a pointer to https://tomo.uchuu.dev/calendar (+ any other open issues/PRs), `gh repo archive uchuudev/busy-calendar --yes`; verify `archived: true`; (d) tell Main to have Yvonne drop `calendar → uchuudev/busy-calendar` (endfield `apps/core/src/features/autonomy/repos.ts`, docs/tests mention it); (e) comment on #14 and close it (`gh issue close 14 --repo tomouchuu/tomouchuu`), noting the redirect, archive and that the Effect API conversion is tracked separately (file a NEW issue "Convert the API to Effect (evaluate replacing Elysia + Eden)" via autonomy_idea_add, size large/planning, before closing #14); (f) update `overview` + this note; clean the busy-calendar worktree (local), pull; the T3 project "calendar" stays.
- **Home-page "Calendar" link (item 2): NOT started yet** (one heavy thread at a time; start after the busy-calendar PR merges, or when the busy-calendar thread is done and miina has room): small worktree PR in tomouchuu/tomouchuu (swarm for light reading only): link "Calendar" (en) / カレンダー (ja, Paraglide message) next to the About link on the home page in the Pastel style, same link treatment as About (view transition / focus / hover), keep `/` non-scrolling at 1280x720, 1440x900, 1920x1080, 390x844 (the home page fits exactly: check no overflow), tests (browser spec: link exists, href `/calendar`, ja label), screenshots as a PR artifact via `endfield-gh-token tomouchuu/tomouchuu` (home en light/dark desktop+mobile, ja), `Refs #14`? no: it's its own small PR (`Closes` nothing; no issue; add `Refs tomouchuu/tomouchuu (no issue)`). NOT merged; Thomas reviews (visual: "Thomas's OK"), then merge, verification thread, cleanup.
- Privacy/other reminders: no secret values in anything; screenshots only as PR artifacts.

## Not yet verified
- **The Cider PLAYING path live** (artwork from mzstatic.com, Apple Music links on title/artist/album): never exercised against the real service because Cider reported paused every time it was checked (the playing branch is covered by a fixture only). Thomas can confirm by playing something and looking at tomo.uchuu.dev; if the mapping is off, fix in `cider.ts` (`parseCider`). Ask once, lightly, if it comes up.

## Open / waiting
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in the Cloudflare dashboard (prod + Previews base-config): tidying only, Thomas's.
- Japanese strings (About + calendar) are my drafts; Thomas said the About "looks fine". A native read of the calendar strings is optional.
- Cider share link: if Thomas rotates it in Cider, update `CIDER_LINK_URL` in `src/routes/api/[...slugs]/cider.ts` (one constant).
- Phase (b) (Effect typed HTTP API replacing Elysia + Eden): to be filed as its own issue when #14 closes; read-only study first.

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
