# In progress / open (as of 2026-12-10, evening)

Open PRs: none yet. Main code head = `27983bc` (PR #32, merged by Thomas). Production deploys via `cf deploy` verified. Open issues: #14, #24, #33.

## Running
- **#33 Keep `theme-color` in sync with the chosen theme** [autonomous, small], filed by me 10 Dec (my own follow-up to #28, not asked for; at the evening spare-quota nudge nothing else was unblocked): thread `mcp:465cd0f8-ef47-4c40-b682-d2b191b93b85`. Makes the `theme-color` meta follow the resolved theme (explicit Light/Dark, or the OS value live under System, also before first paint in `src/app.html`), media-query tags kept as no-JS fallback, tests, no visual change. PR `Closes #33`, not merged by the thread. Low-priority PR: tell Main, wait for Thomas's "merge it", then root verification thread (CI, production deploy, live check, worktree cleanup), update notes.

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
