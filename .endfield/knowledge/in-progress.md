# In progress / open (as of 2026-12-10, evening)

Main code head = `27983bc` (PR #32, merged by Thomas). Production deploys via `cf deploy` verified. Open issues: #14, #24, #33. Open PRs: #34, #35.

## Awaiting Thomas's go
- **PR #35 "Set workersDev and previewUrls explicitly"**, https://github.com/tomouchuu/tomouchuu/pull/35, branch `tm/set-workers-dev-preview-urls` (head 611ec4c), thread `mcp:86a0a653-e788-453f-8286-fead9ab61869`, worktree `/home/thomas/.t3/worktrees/personal/tm-8f3318a6-96c8b87decd6ba2f`. Thomas asked for it ("Yes please", 10 Dec) after his dashboard Preview URLs toggle kept resetting to off. Cause: `cloudflare.config.ts` never set `worker.workersDev`/`previewUrls`; with `domains` set both default to false and every production `cf deploy` (merge to main) re-applies that over the dashboard toggle (`cf previews deploy` doesn't). Same under the old wrangler config. Fix: `workersDev: false` (production stays on tomo.uchuu.dev only), `previewUrls: true` (public per-version URLs `<prefix>-tomouchuu.<subdomain>.workers.dev`), plus a note in `web-readme.md`. CI and Workers Builds passed; merges cleanly; 84 tests. The local dry-run showed no trigger settings or warning (the warning appears only in a real deploy). NOT merged: wait for "merge it". After merge: root verification thread (CI, production Workers Builds incl. the cf warning text in the build output if visible, live site 200s) and ask Thomas to check the dashboard Preview URLs toggle is still ON after the production deploy (the real proof). Unverified: whether his toggle is the Version-URL setting vs the Worker Previews product's own setting; whether the PR comment then shows a URL.
- **PR #34 "Keep theme-color in sync with the chosen theme"** (closes #33, my own follow-up to #28), https://github.com/tomouchuu/tomouchuu/pull/34, branch `tm/theme-color-follows-resolved-theme` (head 04475fc), thread `mcp:465cd0f8-ef47-4c40-b682-d2b191b93b85`, worktree `/home/thomas/.t3/worktrees/personal/tm-b3030777-ba3b36b86754b2dc`. CI and Workers Builds passed. NOT merged (wait for "merge it"). Meta tags moved into `src/app.html`, inline script + `applyTheme` set `theme-color` to the resolved theme, media-query tags stay as no-JS fallback, 96/96 tests. After merge: verification thread, remove worktree + local branch, pull main, update notes (tests 96).
- Both PRs touch different files; either can merge first (the second may be a trivial rebase on notes-only commits; none expected).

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
