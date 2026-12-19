# In progress / open (as of 2026-12-19, just after midnight)

Main code head = `4bf0615` (PR #41, Cider now-playing); notes commits `[skip ci]` on top. 128 tests, check 0 errors + 2 known warnings. Open issues: #14. Open PRs: draft design PRs (see below).

## RUNNING: overnight design comparison (Thomas via Main, m80337, 18 Dec)
Thomas: "use the spare capacity while he sleeps, do designs for the personal site with both fable and Astra". Rules from Main: `defaultBrief: false`, each model works ALONE (no subagents: overrides the swarm line for these threads), same directions for both models, VISUAL ONLY and the copy approved in #38 stays unchanged, each opens a DRAFT PR with a `screenshots` artifact (via `endfield-gh-token tomouchuu/tomouchuu`), NO merge, keep worktrees tidy (miina disk ~84%; threads delete node_modules/.svelte-kit/.cloudflare when done), summary with links to Main by morning.
- Three directions (same brief for both models): (1) **Editorial** (zine/magazine, serif display, warm paper/ink, one accent), (2) **Terminal / software factory** (mono-led, panels, status-line feel, dashboard-like), (3) **Pastel idol stage** (soft gradients, glassy cards, sparkles, rounded type, night-concert dark mode). Branches `tm/design-{editorial,terminal,pastel}-{fable,astra}`; PR titles "Design: <Direction> (Fable 5.2 | Astra 6.3)".
- Fable 5.2 (`claudeAgent` / `claude-fable-5-2`), launched in PARALLEL 18 Dec 23:34 UTC: Editorial `mcp:bf23686b-2250-42db-b659-c9d4537edb54` — **FAILED 23:50 "Killed: out of memory"** (miina memory pressure from 4 heavy threads at once: bun install + vite + Playwright); Terminal `mcp:eee8cef5-c9fa-443e-afff-19bffc37ed04` running; Pastel `mcp:8f790e69-e1c2-4174-81b6-35a02a5f15fc` running.
  - PLAN for the failed one: do NOT restart while the others are still running (would risk another OOM and kill the others). When at least one of the running threads has finished (and ideally two), send the failed Editorial-Fable thread a message via `t3_thread_send` (mode restart/auto) to continue from where it was (keeps its worktree/branch `tm/design-editorial-fable`; tell it: memory ran out, check `free -h` first, don't run vite dev + Playwright + vitest concurrently, run steps one at a time, close browsers/dev servers when finished). If its worktree is broken, relaunch with the same Editorial brief instead.
  - Also tell later Astra launches (Terminal, Pastel) the same memory advice: one heavy command at a time, check `free -h`, close dev servers/browsers.
- Astra 6.3 (`codex` / `gpt-6.3-astra`), ONE AT A TIME (ChatGPT Plus 5-hour cap; never switch to a paid API; if Codex refuses for the limit, wait for the reset): Editorial `mcp:0df9ea83-8151-442a-80b8-19875433ebca` running, its draft PR is **#42** (https://github.com/tomouchuu/tomouchuu/pull/42). NEXT (launch only after the previous Astra thread has finished and reported): Astra Terminal (branch `tm/design-terminal-astra`), THEN Astra Pastel (`tm/design-pastel-astra`). Reuse the exact Fable brief text per direction with the PR title/branch swapped, plus the memory advice; `defaultBrief: false`, worktree from origin/main, full-access.
- When a thread reports: note its PR number/link/preview URL and any failure (artifact upload failed? CI failed?) under Results. If an artifact upload fails with `endfield-gh-token`: tell Main, never use Thomas's gh login, never commit screenshots.
- Morning: send Main one summary with a table (direction × model → draft PR link, preview URL, CI result, one-line design description, caveats such as contrast numbers/anything not done), the OOM failure and what was retried, and which Astra runs didn't finish because of the cap. Do NOT merge any. After Thomas chooses (or says none): ask him whether to close the unchosen draft PRs (branches stay), remove all the design worktrees (`git worktree remove --force` after checking only generated files differ) and local branches, pull main.
- Worktrees to clean up later: one per design thread under `/home/thomas/.t3/worktrees/personal/` (paths come from each thread's report).

### Results so far
- Astra Editorial: draft PR #42 opened (status of checks/artifact not yet known).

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
- PR screenshots go in PR artifacts, uploaded via `endfield-gh-token` (see `overview`; worked for #41). Older screenshots on main (`theme-*`, `kit3-*`, `listenbrainz-*`) stay unless Thomas asks.
- miina can run out of memory when several threads run bun install/vite/Playwright at once: cap parallel heavy threads (3+ at once on 18-19 Dec killed one with OOM).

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
