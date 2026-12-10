# In progress / open (as of 2026-12-10, afternoon)

Nothing running. Open PRs: none. Main code head = `27983bc` (PR #32 merge commit; Thomas merged it himself on GitHub, 10 Dec 15:36 UTC, with a plain merge commit, not rebase). CI success, production Workers Builds success (build acfe3e97), new build live (CSS/app/node hashes changed and match a scratch build), routes 200, dark/light check OK, ListenBrainz widget renders. #29 closed. Cleanup done: only the main worktree is left; local branches for #30 and #32 deleted (remote branches stay). Main checkout: check 0 errors + 2 known warnings, 84/84 tests. There are about 10 other old local `tm/*` / `autonomous/*` branches (harmless; delete on request).

## Waiting on Thomas
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in the Cloudflare dashboard (prod + Previews base-config): tidying only (nothing reads them).
- **#24 Update GitHub README and website About** [small, planning]: refresh for 26/27 (AI prompting, software/models used, inspirations, current projects; less FF14, more general gaming). Needs facts from him.
- **#14 Move busy-calendar's busy/free page here, archive busy-calendar** [large, planning]: open questions: page path, whether Effect comes along, who links to the old URL. Mine when he plans it.

## Possible small follow-ups (only if Thomas wants; none filed)
- `theme-color` meta still follows only the OS setting; toggle icon shows System until hydration for visitors with a saved Light/Dark.
- Vite pin 8.3.1 (no recorded reason; 8.4.x exists): separate decision.
- `.gitignore:7` still lists `.wrangler` (harmless).
- Next autonomous pick if nothing else is open at a nudge: one of the above, filed as an issue first.

## Small known cruft (mention only if relevant)
- Resume link hidden (`cv:` commented in `personal.ts`) but `static/thomas-moore-resume.pdf` still published.
- Stale reed.co.uk work entry in `personal.ts`: Thomas's call.
- `tsconfig.tsbuildinfo` (405 KB) is committed.
- ListenBrainz widget dropped the old "for the Nth time" play count.
