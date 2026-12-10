# In progress / open (as of 2026-12-10, evening)

Main code head = `65c2747` (PR #35, merged by me on Thomas's go, 10 Dec 19:13 UTC); notes commits `[skip ci]` on top. Production deploy OK. Open issues: #14, #24, #33, #36. Open PRs: #34, #37.

## Check with Thomas
- **Dashboard Preview URLs toggle**: he should confirm it is still ON after the #35 production deploy (19:14 UTC). Real proof that `previewUrls: true` fixed the reset. If OFF again: it may be the Worker Previews product's own setting; look at the dashboard deploy log.

## Running
- PR #34 thread `mcp:465cd0f8-ef47-4c40-b682-d2b191b93b85`: rebased `tm/theme-color-follows-resolved-theme` onto main with no conflicts, force-pushed (head de53ba3; local check 0 errors, 96/96 tests, build OK); watching CI and Workers Builds and will report what the Cloudflare PR comment now shows (Thomas hopes for a preview URL). When it reports: tell Thomas the result.

## Awaiting Thomas's go
- **PR #34 "Keep theme-color in sync with the chosen theme"** (closes #33), https://github.com/tomouchuu/tomouchuu/pull/34, worktree `/home/thomas/.t3/worktrees/personal/tm-b3030777-ba3b36b86754b2dc`. NOT merged. After merge: verification thread, remove worktree + local branch, pull main, update notes (tests 96).
- **PR #37 "Exclude .endfield notes from Tailwind source scanning"** (closes #36, my own find from the #35 check), https://github.com/tomouchuu/tomouchuu/pull/37, branch `tm/exclude-endfield-tailwind-scan` (head 2b09bf7), thread `mcp:5076ddc7-3ef1-4d3b-abef-47cae1790c6b`, worktree `/home/thomas/.t3/worktrees/personal/tm-ffac2ab0-4de97399dd8b440a`. CI and Workers Builds passed; mergeable. `@source not` excludes `.endfield` and root `*.md` (docs/ is still scanned); the thread verified exactly four notes-only candidates were removed and the CSS hash stays stable across notes edits. Asset hashes change once on its deploy. NOT merged (low priority; wait for "merge it"). After merge: verification thread (CI, production deploy, live check, a notes commit afterwards doesn't change the hash), remove worktree + local branch, pull main, add a line to `how-it-is-built` gotchas (Tailwind source exclusion).
- Both PRs touch different files. If one merges first the other may need a trivial rebase (the threads can do it).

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
