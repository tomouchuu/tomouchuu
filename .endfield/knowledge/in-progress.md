# In progress / open (as of 2026-12-10, evening)

Main code head = `65c2747` (PR #35 merged by me on Thomas's "Merge it", 10 Dec 19:13 UTC); notes commits `[skip ci]` on top. Production deploy OK (CI success, Workers Builds build d463f3be, routes 200). Open issues: #14, #24, #33, #36. Open PR: #34.

## Check with Thomas
- **Dashboard Preview URLs toggle**: after the #35 production deploy (19:14 UTC) he should confirm it is still ON (the proof that `previewUrls: true` fixed the reset). The deploy-check output didn't show the cf warning (only visible in the dashboard log). If it's OFF again: the toggle may be the Worker Previews product's own setting, not `previewUrls`; look at the dashboard deploy log.

## Running
- PR #34 thread `mcp:465cd0f8-ef47-4c40-b682-d2b191b93b85`: rebasing `tm/theme-color-follows-resolved-theme` onto main after the #35 deploy (Thomas's ask), re-running checks, and reporting what the Cloudflare PR comment shows now (hoping for a preview URL). Then tell Thomas the result; he says "merge it".
- **#36 Exclude `.endfield` notes from Tailwind scanning** [autonomous, small], filed by me 10 Dec after the #35 check found asset hashes changed (Tailwind v4 auto-scans committed `.endfield/knowledge/*.md`, so each notes commit changes the CSS; harmless but churns cache): thread `mcp:5076ddc7-3ef1-4d3b-abef-47cae1790c6b` (worktree), `@source not` fix, PR `Closes #36`, not merged by the thread. Low priority: tell Main/Thomas, wait for "merge it". Note: the asset hashes will change once on that deploy.

## Awaiting Thomas's go
- **PR #34 "Keep theme-color in sync with the chosen theme"** (closes #33), https://github.com/tomouchuu/tomouchuu/pull/34, branch `tm/theme-color-follows-resolved-theme`, worktree `/home/thomas/.t3/worktrees/personal/tm-b3030777-ba3b36b86754b2dc` (the only extra worktree besides the #36 thread's). NOT merged. After merge: verification thread, remove worktree + local branch, pull main, update notes (tests 96).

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
