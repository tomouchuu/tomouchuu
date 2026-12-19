# In progress / open (as of 2026-12-19, ~00:10 UTC)

Main code head = `4bf0615` (PR #41, Cider now-playing); notes commits `[skip ci]` on top. 128 tests, check 0 errors + 2 known warnings. Open issues: #14. Open PRs: draft design PRs (see below).

## RUNNING: overnight design comparison (Thomas via Main, m80337, 18 Dec)
Thomas: "use the spare capacity while he sleeps, do designs for the personal site with both fable and Astra". Rules from Main: `defaultBrief: false`, each model works ALONE (no subagents: overrides the swarm line for these threads), same directions for both models, VISUAL ONLY and the copy approved in #38 stays unchanged, each opens a DRAFT PR with a `screenshots` artifact (via `endfield-gh-token tomouchuu/tomouchuu`), NO merge, keep worktrees tidy (miina disk ~84%; threads delete node_modules/.svelte-kit/.cloudflare when done), summary with links to Main by morning.
- Three directions (same brief for both models): (1) **Editorial** (zine/magazine, serif display, warm paper/ink, one accent), (2) **Terminal / software factory** (mono-led, panels, status-line feel, dashboard-like), (3) **Pastel idol stage** (soft gradients, glassy cards, sparkles, rounded type, night-concert dark mode). Branches `tm/design-{editorial,terminal,pastel}-{fable,astra}`; PR titles "Design: <Direction> (Fable 5.2 | Astra 6.3)".
- **CONCURRENCY RULE (learned 18-19 Dec): miina runs out of memory when 3+ design threads run bun/vite/Playwright at once.** Two Fable threads died within 35 minutes (Editorial 23:50 "Killed: out of memory", Terminal 00:06 cause unknown but right after Astra Terminal started: treat as OOM too). Keep AT MOST TWO design threads running at the same time; restart/launch the next only when one has finished.
- Fable 5.2 (`claudeAgent` / `claude-fable-5-2`), all launched 18 Dec 23:34 UTC in parallel: Editorial `mcp:bf23686b-2250-42db-b659-c9d4537edb54` **FAILED 23:50 (OOM)**, worktree branch `tm/design-editorial-fable`; Terminal `mcp:eee8cef5-c9fa-443e-afff-19bffc37ed04` **FAILED 00:06 (cause unknown)**, branch `tm/design-terminal-fable`, worktree `/home/thomas/.t3/worktrees/personal/tm-91c574ea-c07bfa11e0cac775`; Pastel `mcp:8f790e69-e1c2-4174-81b6-35a02a5f15fc` RUNNING.
  - RESTART PLAN (one at a time, only when fewer than two design threads are running): send the failed thread a message with `t3_thread_send` (mode restart/auto) to continue from its own worktree: "The previous run was killed (out of memory on miina). Continue where you left off. Check `free -h` first, run ONE heavy command at a time (never dev server + Playwright + vitest together), close browsers and dev servers as soon as you are done with them; clean generated files at the end as in the brief." Order: Fable Terminal first, then Fable Editorial (or Fable Editorial first if its worktree has more progress: check item count/PR). If the worktree is unusable, relaunch with the original brief for that direction.
- Astra 6.3 (`codex` / `gpt-6.3-astra`), ONE AT A TIME (ChatGPT Plus 5-hour cap; never switch to a paid API; if Codex refuses for the limit, wait for the reset): Editorial `mcp:0df9ea83-8151-442a-80b8-19875433ebca` DONE (draft PR #42); Terminal `mcp:5cc4018d-b77e-4a13-a9b6-6d7e325a00d1` RUNNING (branch `tm/design-terminal-astra`, launched ~00:05). NEXT: Astra Pastel (`tm/design-pastel-astra`) after Astra Terminal finishes: reuse the Fable Pastel brief text with the Astra title/branch swapped plus the memory warning section; `defaultBrief: false`, worktree from origin/main, full-access. Respect the two-thread rule: if a Fable restart is running alongside, count it.
- When a thread reports: note its PR number/link/preview URL and any failure under Results. If an artifact upload fails with `endfield-gh-token`: tell Main, never use Thomas's gh login, never commit screenshots.
- Morning: send Main one summary with a table (direction × model → draft PR link, preview URL, CI result, one-line design description, contrast numbers/caveats), the OOM failures and what was retried, and which runs didn't finish (e.g. Astra cap). Do NOT merge any. After Thomas chooses (or says none): ask him whether to close the unchosen draft PRs (branches stay), remove all the design worktrees (`git worktree remove --force` after checking only generated files differ) and local branches, pull main.
- Worktrees to clean up later under `/home/thomas/.t3/worktrees/personal/`: Astra Editorial `tm-d9ea6ccc-31a1b2dbfa42cf3b`; Fable Terminal `tm-91c574ea-c07bfa11e0cac775`; the others' paths come from their reports.

### Results so far
- **Astra Editorial: DONE.** Draft PR **#42** https://github.com/tomouchuu/tomouchuu/pull/42 , preview https://3f4fbb67-tomouchuu.tomouchuu.workers.dev . Oversized serif type, tilted monochrome portrait, warm paper + deep ink + vermilion, thin rules around the listening credit and socials, About as an article beside a compact CV column. Main-text contrast 15.27:1 light, 15.18:1 dark. check 0 errors + 2 known warnings, 128 tests, build + deploy dry-run OK, CI and Workers Builds passed, screenshots artifact uploaded (12 screenshots, 2.74 MB) via `endfield-gh-token` OK. Worktree tidied.

## Not yet verified
- **The Cider PLAYING path live** (artwork from mzstatic.com, Apple Music links on title/artist/album): never exercised against the real service because Cider reported paused every time it was checked (the playing branch is covered by a fixture only). Thomas can confirm by playing something and looking at tomo.uchuu.dev; if the mapping is off, fix in `cider.ts` (`parseCider`). Ask once, lightly, if it comes up.

## Open / waiting
- **#14 Move busy-calendar's busy/free page here, archive busy-calendar** [large, planning]: open questions: page path, whether Effect comes along, who links to the old URL. Mine when he plans it. Move busy-calendar's `ci.yml` job (`check-and-build`) to `blacksmith-2vcpu-ubuntu-2404` when it starts (see `overview`).
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in the Cloudflare dashboard (prod + Previews base-config): tidying only, Thomas's.
- Japanese About text is my draft; Thomas said "looks fine". A native read by someone else is optional.
- Cider share link: if Thomas rotates it in Cider, update `CIDER_LINK_URL` in `src/routes/api/[...slugs]/cider.ts` (one constant).

## Facts
- Tests: 128 in 21 files; `bun run check` 0 errors + 2 known warnings. Old local branches (about 13 `tm/*`/`autonomous/*`) linger locally and on origin; harmless, delete on request. A stale gitignored `.svelte-kit/.svelte-check` cache reappears after renames: delete it if `check` reports errors about removed components.
- About bio lives in Paraglide `messages/en.json`/`ja.json` (three paragraphs stored in pieces around links/italics: inspirations, FF14, drums); locale by `PARAGLIDE_LOCALE` cookie, not `/ja` or Accept-Language; `/about` is prerendered English HTML that switches language after hydration. `LocaleWatcher` sets `document.documentElement.lang` client-side (#40). `src/app.css` has `@source not "../.endfield"` and `"../*.md"` so notes commits no longer change the CSS hash (#37). `theme-color` meta follows the resolved theme (#34).
- PR screenshots go in PR artifacts, uploaded via `endfield-gh-token` (see `overview`; worked for #41 and #42). Older screenshots on main (`theme-*`, `kit3-*`, `listenbrainz-*`) stay unless Thomas asks.

## Possible small follow-ups (only if Thomas wants; none filed)
- Show "Paused: …" from Cider instead of falling back to ListenBrainz when paused (small change in `parseCider`).
- On the home page with the `ja` cookie, the job title and "Currently in <location>" stay English (needs new Japanese copy: his call).
- Toggle icon shows System until hydration for visitors with a saved Light/Dark.
- Vite pin 8.3.1 (no recorded reason; 8.4.x exists): separate decision.
- `.gitignore:7` still lists `.wrangler` (harmless).

## Small known cruft (mention only if relevant)
- Resume link hidden (`cv:` commented in `personal.ts`) but `static/thomas-moore-resume.pdf` still published.
- `tsconfig.tsbuildinfo` (405 KB) is committed.
- Twitter link/icon is the old twitter.com bird; Apple Music link uses the old itunes.apple.com profile format; footer `uchuu.dev` 308s to www.uchuu.dev (all noted, none requested).
