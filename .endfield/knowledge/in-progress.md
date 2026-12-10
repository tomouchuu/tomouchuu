# In progress / open (as of 2026-12-10, evening)

PR #35 (explicit `workersDev: false` / `previewUrls: true` in `cloudflare.config.ts` + web-readme note) merged by me on Thomas's "Merge it": rebase-merged as 65c2747. Production `cf deploy` for it is running via Workers Builds. Open issues: #14, #24, #33. Open PR: #34.

## Running now
- Verification thread `mcp:fd7a371b-94fb-4d1c-a8c6-2202d19c2238` for #35: CI + production Workers Builds (any Preview URLs warning text), live routes, asset hashes unchanged, removes worktree `tm-8f3318a6-96c8b87decd6ba2f` + local branch `tm/set-workers-dev-preview-urls`, pulls main, check/test. Reports DEPLOY OK/FAILED. Then ask Thomas to confirm the dashboard Preview URLs toggle is still ON after this production deploy (the real proof that #35 fixed the reset); if it's OFF again, look at the real deploy log in the dashboard (the cf warning text) and at whether his toggle is the Worker Previews product's own setting rather than `previewUrls`.
- Thread `mcp:465cd0f8-ef47-4c40-b682-d2b191b93b85` (PR #34) was told (Thomas's ask) to wait for the main deploy to finish, rebase `tm/theme-color-follows-resolved-theme` onto main (resolve conflicts, force-with-lease its own branch), re-run checks, and report what the Cloudflare PR comment shows now (hoping it lists a preview URL). Thomas wants the comment showing a preview URL.

## Awaiting Thomas's go
- **PR #34 "Keep theme-color in sync with the chosen theme"** (closes #33), https://github.com/tomouchuu/tomouchuu/pull/34, branch `tm/theme-color-follows-resolved-theme`, worktree `/home/thomas/.t3/worktrees/personal/tm-b3030777-ba3b36b86754b2dc`. NOT merged (wait for "merge it" after the rebase). Meta tags moved into `src/app.html`, inline script + `applyTheme` set `theme-color` to the resolved theme (`hsl(210 90% 98%)` / `hsl(215 40% 12%)`), media-query tags stay as no-JS fallback, 96 tests. After merge: verification thread, remove worktree + local branch, pull main, update notes (tests 96).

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
