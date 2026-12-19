# In progress / open (as of 2026-12-19)

Main code head = `4bf0615` (PR #41, Cider now-playing); notes commits `[skip ci]` on top. 128 tests, check 0 errors + 2 known warnings. Open issues: #14. Open PRs: draft design PRs #42, #43 (being closed), #44 (chosen).

## DESIGN CHOSEN: Pastel idol stage, PR #44 (Thomas, 19 Dec)
Thomas: "I think #44 is the preference so close the others, but there are a few issues with it": (1) moving Home → About, he isn't a fan of the work experience (History timeline) loading in; (2) the picture (avatar) transition between pages leaves a background there; (3) a little padding at the bottom of the homepage can be removed so there's no scrolling.
- Thread `mcp:f4d1dc6b-a1e2-4ec3-a3a6-5fe140b13ec2` (existing worktree of `tm/design-pastel-fable`, `/home/thomas/.t3/worktrees/personal/tm-0e89ab0e-4a7621e44a5956a2`, launched 19 Dec; ONE thread at a time because of the miina memory freeze; swarm only for light read-only work): Part 1: closes PRs #42 and #43 via `endfield-gh-token` (branches stay on GitHub), removes the worktrees + local branches of the rejected designs (Astra Editorial `tm-d9ea6ccc-31a1b2dbfa42cf3b`, Astra Terminal `tm-3fe6b9a4-c3f872d84f1f0391`, Fable Terminal `tm-91c574ea-c07bfa11e0cac775`, Fable Editorial's); Part 2: fixes the three issues on `tm/design-pastel-fable` (preload the personal/timeline data for About so it doesn't visibly load; clean avatar view-transition with no leftover background/ghost frame; remove bottom padding so `/` doesn't scroll at 1280x720, 1440x900, 1920x1080 and 390x844), updates the PR #44 description and the `screenshots` artifact, keeps it a DRAFT, waits for CI + Workers Builds.
- When it reports: tell Thomas (my answer + Main) with the preview URL; he reviews; then mark #44 ready (a thread: `gh pr ready 44`), he says "merge it", rebase onto main first if needed (the design PR touches many files; main may have moved only by notes), pr_merge (rebase), root verification thread (CI, production deploy, live `/`, `/about` en+ja, theme toggle, no console errors, scrollHeight check on `/`, transition), cleanup (remove the #44 worktree + local branch), update notes: `how-it-is-built` (design: Pastel tokens in `src/app.css`, `stage-backdrop` and `sparkle` components, `@fontsource/m-plus-rounded-1c` dependency, theme-color values `#dff0ff`/`#120e2b`), `overview`.
- Remaining design leftovers: the failed Fable Editorial/Terminal threads and never-launched Astra Pastel are now moot (don't restart). The Astra Editorial #42, Terminal #43 PRs' remote branches stay on GitHub.
- Freeze note: Main's freeze ("nothing new until Thomas is up", at most one thread) lifted by Thomas being up and asking; keep to ONE heavy thread at a time while miina recovers.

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
- PR #44 facts: "Idol live stage": light = daytime show (sky blue, lilac, pink washes, white spotlights, deep indigo ink); dark = night concert (deep indigo hall, pink/lilac/blue spotlights); frosted rounded glass cards; decorative non-text glints, stars, ribbons (`stage-backdrop`, `sparkle` components); now-playing as mini music-player card; About = two glass cards + ribbon timeline; theme-color `#dff0ff`/`#120e2b`; dependency `@fontsource/m-plus-rounded-1c` (Latin subset); Japanese via system rounded-gothic stack. Preview https://b6203237-tomouchuu.tomouchuu.workers.dev. Contrast measured: text 7.3-12.6:1, links ≥4.6:1 (name gradient weakest stop 3.97/4.60 for large text).
- PR screenshots go in PR artifacts, uploaded via `endfield-gh-token` (see `overview`; worked for #41, #42, #44). Older screenshots on main (`theme-*`, `kit3-*`, `listenbrainz-*`) stay unless Thomas asks.

## Possible small follow-ups (only if Thomas wants; none filed)
- Show "Paused: …" from Cider instead of falling back to ListenBrainz when paused (small change in `parseCider`).
- On the home page with the `ja` cookie, the job title and "Currently in <location>" stay English (needs new Japanese copy: his call).
- Vite pin 8.3.1 (no recorded reason; 8.4.x exists): separate decision.
- `.gitignore:7` still lists `.wrangler` (harmless).

## Small known cruft (mention only if relevant)
- Resume link hidden (`cv:` commented in `personal.ts`) but `static/thomas-moore-resume.pdf` still published.
- `tsconfig.tsbuildinfo` (405 KB) is committed.
- Twitter link/icon is the old twitter.com bird; Apple Music link uses the old itunes.apple.com profile format; footer `uchuu.dev` 308s to www.uchuu.dev (all noted, none requested).
