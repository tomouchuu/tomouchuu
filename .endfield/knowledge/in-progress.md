# In progress / open (as of 2026-12-19, ~00:40 UTC)

Main code head = `4bf0615` (PR #41, Cider now-playing); notes commits `[skip ci]` on top. 128 tests, check 0 errors + 2 known warnings. Open issues: #14. Open PRs: draft design PR #42 (and any others opened by design threads).

## FREEZE, TIGHTER (Main, m81862 + m82295, 19 Dec): AT MOST ONE THREAD RUNNING, LAUNCH NOTHING NEW UNTIL THOMAS IS UP
miina was overloaded (load ~160, out of memory) by ~15 parallel threads across the Bots. Main: trim to one running thread; launch nothing new until Thomas is up; queued Astra designs wait.
- **Done at ~00:40 (miina answering again):** both design threads were still running with no PR yet: Fable Pastel (`mcp:8f790e69-e1c2-4174-81b6-35a02a5f15fc`, 71 steps, further along) and Astra Terminal (`mcp:5cc4018d-b77e-4a13-a9b6-6d7e325a00d1`, 44 steps; also on the nearly exhausted Codex window). I STEERED Astra Terminal to wrap up with light commands only (commit, push `tm/design-terminal-astra`, open the DRAFT PR marked as cut short: unverified, no screenshots; delete generated files; short report). Fable Pastel continues as the ONE running thread. Check Astra Terminal's report when it lands (its PR will be an unfinished/unverified draft: say so in the morning summary).
- **Cleanup still to do** (only after Astra Terminal finishes and when Main allows a thread): tiny shell-only root thread (no bun/vite/Playwright) deleting generated files (`node_modules .svelte-kit .cloudflare test-results playwright-report`) in worktrees of FINISHED/FAILED design threads: Astra Editorial (`tm/design-editorial-astra`, `/home/thomas/.t3/worktrees/personal/tm-d9ea6ccc-31a1b2dbfa42cf3b`), Fable Terminal (`tm/design-terminal-fable`, `tm-91c574ea-c07bfa11e0cac775`), Fable Editorial (`tm/design-editorial-fable`, path from `git worktree list`), and Astra Terminal's once done; keep worktrees and branches; report `df`, `free`, `uptime`, top memory processes. Never touch the worktree of a running thread. Ask Main before launching it (counts as a thread).

## Overnight design comparison (Thomas via Main, m80337, 18 Dec): STATE
Thomas: "use the spare capacity while he sleeps, do designs for the personal site with both fable and Astra". Rules from Main: `defaultBrief: false`, each model works ALONE (no subagents), same directions for both models, VISUAL ONLY and the copy approved in #38 unchanged, each opens a DRAFT PR with a `screenshots` artifact (via `endfield-gh-token tomouchuu/tomouchuu`), NO merge, keep worktrees tidy, summary with links to Main by morning.
- Three directions: (1) **Editorial** (zine/magazine, serif display, warm paper/ink, one accent), (2) **Terminal / software factory** (mono-led, panels, status-line feel), (3) **Pastel idol stage** (soft gradients, glassy cards, sparkles, rounded type, night-concert dark mode). Branches `tm/design-{editorial,terminal,pastel}-{fable,astra}`; PR titles "Design: <Direction> (Fable 5.2 | Astra 6.3)".
- **CONCURRENCY LESSON (18-19 Dec): miina runs out of memory with several design threads at once (killed two Fable runs); the whole machine collapsed under ~15 parallel threads across the Bots.** When the freeze lifts: ONE thread at a time.
- Fable 5.2 (`claudeAgent` / `claude-fable-5-2`), launched 18 Dec 23:34 UTC in parallel: Editorial `mcp:bf23686b-2250-42db-b659-c9d4537edb54` **FAILED 23:50 (OOM)**; Terminal `mcp:eee8cef5-c9fa-443e-afff-19bffc37ed04` **FAILED 00:06 (cause unknown, likely OOM)**, worktree `tm-91c574ea-c07bfa11e0cac775`; Pastel `mcp:8f790e69-e1c2-4174-81b6-35a02a5f15fc` RUNNING (the one thread allowed).
  - RESTART PLAN (only after Main/Thomas lift the freeze, strictly ONE at a time): `t3_thread_send` to the failed thread: "The previous run was killed (out of memory on miina). Continue where you left off. Check `free -h` first, run ONE heavy command at a time (never dev server + Playwright + vitest together), close browsers and dev servers when done; clean generated files at the end as in the brief." Order: Terminal first, then Editorial (or by progress). If a worktree is unusable, relaunch with the original brief for that direction.
- Astra 6.3 (`codex` / `gpt-6.3-astra`), one at a time (ChatGPT Plus 5-hour cap; never switch to a paid API; if Codex refuses for the limit, wait for the reset; Main: both Codex windows are on pace to run out): Editorial `mcp:0df9ea83-8151-442a-80b8-19875433ebca` DONE (draft PR #42); Terminal `mcp:5cc4018d-b77e-4a13-a9b6-6d7e325a00d1` being WOUND DOWN early (see freeze); Astra Pastel (`tm/design-pastel-astra`) QUEUED, NOT launched: reuse the Fable Pastel brief text with the Astra title/branch swapped plus a memory-warning section; `defaultBrief: false`, worktree from origin/main, full-access.
- When a thread reports: note its PR number/link/preview URL and any failure under Results. If an artifact upload fails with `endfield-gh-token`: tell Main, never use Thomas's gh login, never commit screenshots.
- Morning: send Main one summary with a table (direction × model → draft PR link, preview URL, CI result, one-line design description, contrast numbers/caveats), the OOM failures and the freezes, which draft is incomplete (Astra Terminal cut short), what's still queued (Fable Editorial + Terminal restarts, Astra Pastel) and what Thomas needs to decide. Do NOT merge any. After Thomas chooses (or says none): ask whether to close the unchosen draft PRs (branches stay), remove all design worktrees (`git worktree remove --force` after checking only generated files differ) and local branches, pull main.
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
