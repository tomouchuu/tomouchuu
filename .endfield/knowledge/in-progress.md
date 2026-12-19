# In progress / open (as of 2026-12-19)

Main code head = `4bf0615` (PR #41, Cider now-playing); notes commits `[skip ci]` on top. 128 tests on main (133 on #44), check 0 errors + 2 known warnings. Open issues: #14. Open PR: draft #44 (chosen design).

## AWAITING THOMAS: review of PR #44 (Pastel idol stage), then "merge it"
Thomas chose #44 (19 Dec) and gave three issues; all three fixed by thread `mcp:f4d1dc6b-a1e2-4ec3-a3a6-5fe140b13ec2` (worktree `/home/thomas/.t3/worktrees/personal/tm-0e89ab0e-4a7621e44a5956a2`, branch `tm/design-pastel-fable`, head 13c99fd, two commits). PR https://github.com/tomouchuu/tomouchuu/pull/44 still a DRAFT, CI + Workers Builds pass, preview https://c9ebb6b9-tomouchuu.tomouchuu.workers.dev, `screenshots` artifact updated (before/after proof shots + earlier set), PR description has "Changes after review".
- Fixes: (1) About timeline: `src/routes/about/+page.ts` passes the already-cached `personal` data from the home page, timeline component skips its own fetch when it has it; a direct cold visit to /about still fetches on mount with the same skeleton/error (prerendered pages can't call `/api` at build time); proof: blocked `/api/personal`, Home → About showed all 8 entries instantly, 0 requests, light and dark. (2) Avatar transition: the ghost was the home page's ring + halo, outside the moving element; `view-transition-name` now on the ring wrapper in `+page.svelte` and `about/+page.svelte`; `app.css` draws only the new snapshot with `mix-blend-mode: normal` and transparent background; reduced-motion rule kept. (3) Home scroll: removed layout `pb-10` and used `min-h-dvh`, About has its own bottom padding (still scrolls); socials one row on desktop / smaller chips on phones; now-playing a row on phones; new `short:` variant for ≤800px-high screens. scrollHeight == innerHeight on `/` at 1280×720, 1440×900, 1920×1080, 390×844 (light + dark). Caveat: the phone fit is exact; a very long track title could push it over by a few px (tested a two-line title OK).
- Tests 133/133 (2 new test files for the About loader and timeline); check 0 errors + 2 known warnings; build and deploy dry-run pass; no swarm used; Svelte autofixer unavailable.
- Next: Thomas reviews the preview; then (a thread) `gh pr ready 44`; he says "merge it"; rebase onto main if needed; pr_merge (rebase); root verification thread (CI, production deploy, live `/`, `/about` en+ja, theme toggle, no console errors, scrollHeight check on `/`, transition); remove the #44 worktree + local branch; update notes (`how-it-is-built`: Pastel tokens in `src/app.css`, `stage-backdrop` + `sparkle` components, `@fontsource/m-plus-rounded-1c` dependency, theme-color `#dff0ff`/`#120e2b`, About loader preload, view-transition on the ring wrapper, `short:` variant, tests 133; `overview` history Dec 19).

## ASK THOMAS (before deleting anything): two rejected Fable designs exist only as UNCOMMITTED, LOCAL work
PRs #42 and #43 are closed (branches stay on GitHub), their worktrees and local branches removed. But the Fable Terminal worktree (`tm-91c574ea-c07bfa11e0cac775`, branch `tm/design-terminal-fable`) and Fable Editorial worktree (`tm-d81b5910-0709311d4e3b8169`, branch `tm/design-editorial-fable`) each hold a whole design as uncommitted tracked changes (14 files incl. `package.json`, `bun.lock`, `app.css`, route pages, plus an untracked screenshot script); neither branch exists on GitHub. They were left untouched. Deleting them loses that work for good, so ask Thomas: (a) throw both away, or (b) commit + push each to a branch on GitHub as a backup first (no PR), then remove the worktrees. Never remove them without his answer.

## Not yet verified
- **The Cider PLAYING path live** (artwork from mzstatic.com, Apple Music links on title/artist/album): never exercised against the real service because Cider reported paused every time it was checked (the playing branch is covered by a fixture only). Thomas can confirm by playing something and looking at tomo.uchuu.dev; if the mapping is off, fix in `cider.ts` (`parseCider`). Ask once, lightly, if it comes up.

## Open / waiting
- **#14 Move busy-calendar's busy/free page here, archive busy-calendar** [large, planning]: open questions: page path, whether Effect comes along, who links to the old URL. Mine when he plans it. Move busy-calendar's `ci.yml` job (`check-and-build`) to `blacksmith-2vcpu-ubuntu-2404` when it starts (see `overview`).
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in the Cloudflare dashboard (prod + Previews base-config): tidying only, Thomas's.
- Japanese About text is my draft; Thomas said "looks fine". A native read by someone else is optional.
- Cider share link: if Thomas rotates it in Cider, update `CIDER_LINK_URL` in `src/routes/api/[...slugs]/cider.ts` (one constant).

## Facts
- Tests: 128 on main in 21 files; `bun run check` 0 errors + 2 known warnings. Old local branches (about 13 `tm/*`/`autonomous/*`) linger locally and on origin; harmless, delete on request. A stale gitignored `.svelte-kit/.svelte-check` cache reappears after renames: delete it if `check` reports errors about removed components.
- About bio lives in Paraglide `messages/en.json`/`ja.json` (three paragraphs stored in pieces around links/italics: inspirations, FF14, drums); locale by `PARAGLIDE_LOCALE` cookie, not `/ja` or Accept-Language; `/about` is prerendered English HTML that switches language after hydration. `LocaleWatcher` sets `document.documentElement.lang` client-side (#40). `src/app.css` has `@source not "../.endfield"` and `"../*.md"` so notes commits no longer change the CSS hash (#37). `theme-color` meta follows the resolved theme (#34).
- PR #44 design: "Idol live stage": light = daytime show (sky blue, lilac, pink washes, white spotlights, deep indigo ink); dark = night concert (deep indigo hall, pink/lilac/blue spotlights); frosted rounded glass cards; decorative non-text glints, stars, ribbons (`stage-backdrop`, `sparkle` components); now-playing as mini music-player card; About = two glass cards + ribbon timeline; dependency `@fontsource/m-plus-rounded-1c` (Latin subset); Japanese via system rounded-gothic stack. Contrast measured: text 7.3-12.6:1, links ≥4.6:1 (name gradient weakest stop 3.97/4.60 for large text).
- PR screenshots go in PR artifacts, uploaded via `endfield-gh-token` (see `overview`; worked for #41, #42, #44). Older screenshots on main (`theme-*`, `kit3-*`, `listenbrainz-*`) stay unless Thomas asks.
- Freeze (Main, 19 Dec): miina was overloaded; Thomas being up lifted "nothing new until Thomas is up", but keep to ONE heavy thread at a time while miina recovers.

## Possible small follow-ups (only if Thomas wants; none filed)
- Show "Paused: …" from Cider instead of falling back to ListenBrainz when paused (small change in `parseCider`).
- On the home page with the `ja` cookie, the job title and "Currently in <location>" stay English (needs new Japanese copy: his call).
- Vite pin 8.3.1 (no recorded reason; 8.4.x exists): separate decision.
- `.gitignore:7` still lists `.wrangler` (harmless).

## Small known cruft (mention only if relevant)
- Resume link hidden (`cv:` commented in `personal.ts`) but `static/thomas-moore-resume.pdf` still published.
- `tsconfig.tsbuildinfo` (405 KB) is committed.
- Twitter link/icon is the old twitter.com bird; Apple Music link uses the old itunes.apple.com profile format; footer `uchuu.dev` 308s to www.uchuu.dev (all noted, none requested).
