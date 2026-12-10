# In progress / open (as of 2026-12-10, evening)

Main code head = `27983bc` (PR #32, merged by Thomas). Production deploys via `cf deploy` verified. Open issues: #14, #24, #33. Open PR: #34.

## Awaiting Thomas's go
- **PR #34 "Keep theme-color in sync with the chosen theme"** (closes #33, my own follow-up to #28), https://github.com/tomouchuu/tomouchuu/pull/34, branch `tm/theme-color-follows-resolved-theme` (head 04475fc), thread `mcp:465cd0f8-ef47-4c40-b682-d2b191b93b85`, worktree `/home/thomas/.t3/worktrees/personal/tm-b3030777-ba3b36b86754b2dc`. CI and Workers Builds (`cf previews deploy`) passed; merges cleanly (one commit behind main, only a notes commit). NOT merged (low priority; wait for "merge it"). What it does: the two `theme-color` meta tags moved from `+layout.svelte` into `src/app.html`; the inline script sets them to the resolved theme's colour before first paint (`hsl(210 90% 98%)` light, `hsl(215 40% 12%)` dark); `applyTheme` in `src/lib/theme/theme-state.svelte.ts` updates them on changes; `THEME_COLORS` / `THEME_COLOR_SELECTOR` exported from `#lib/theme`; media-query tags remain the no-JS fallback. Tests: ThemeWatcher browser spec, new `inline-script.svelte.spec.ts`, a node test that keeps `app.html` colours equal to `THEME_COLORS`; 96/96 tests, check 0 errors, build and deploy dry-run OK; Playwright against the prod build verified every OS × stored-value combination.
- After "merge it" (or if Thomas merges it himself): root verification thread (CI, production Workers Builds, live check that the meta tags/inline script are new, dark/light check), remove worktree `tm-b3030777-ba3b36b86754b2dc` + local branch, pull main, update notes (tests count 96, theme-color behaviour). Main needs telling that #34 is ready (Thomas reads my chat; message Main if he doesn't answer).

## Waiting on Thomas
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in the Cloudflare dashboard (prod + Previews base-config): tidying only (nothing reads them).
- **#24 Update GitHub README and website About** [small, planning]: refresh for 26/27 (AI prompting, software/models used, inspirations, current projects; less FF14, more general gaming). Needs facts from him; I have declined to invent them.
- **#14 Move busy-calendar's busy/free page here, archive busy-calendar** [large, planning]: open questions: page path, whether Effect comes along, who links to the old URL. Mine when he plans it.

## Possible small follow-ups (only if Thomas wants; none filed)
- Toggle icon shows System until hydration for visitors with a saved Light/Dark.
- Vite pin 8.3.1 (no recorded reason; 8.4.x exists): separate decision.
- `.gitignore:7` still lists `.wrangler` (harmless).
- About 10 old local `tm/*` / `autonomous/*` branches in the miina checkout (harmless; delete on request).

## Small known cruft (mention only if relevant)
- Resume link hidden (`cv:` commented in `personal.ts`) but `static/thomas-moore-resume.pdf` still published.
- Stale reed.co.uk work entry in `personal.ts`: Thomas's call.
- `tsconfig.tsbuildinfo` (405 KB) is committed.
- ListenBrainz widget dropped the old "for the Nth time" play count.
