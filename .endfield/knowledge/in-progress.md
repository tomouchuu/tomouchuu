# In progress / open (as of 2026-12-10, evening)

Main code head = `27983bc` (PR #32, merged by Thomas). Production deploys via `cf deploy` verified. Open issues: #14, #24, #33. Open PR: #34.

## Awaiting Thomas's go
- **PR #34 "Keep theme-color in sync with the chosen theme"** (closes #33, my own follow-up to #28), https://github.com/tomouchuu/tomouchuu/pull/34, branch `tm/theme-color-follows-resolved-theme` (head 04475fc), thread `mcp:465cd0f8-ef47-4c40-b682-d2b191b93b85`, worktree `/home/thomas/.t3/worktrees/personal/tm-b3030777-ba3b36b86754b2dc`. CI and Workers Builds passed. NOT merged (wait for "merge it"). Meta tags moved into `src/app.html`, inline script + `applyTheme` set `theme-color` to the resolved theme (`hsl(210 90% 98%)` / `hsl(215 40% 12%)`), media-query tags stay as no-JS fallback, 96/96 tests. After merge: root verification thread (CI, production Workers Builds, live check, dark/light), remove that worktree + local branch, pull main, update notes (tests 96).
- **Preview URLs keep resetting to off (Thomas asked 10 Dec evening)**: diagnosed (study thread `mcp:a204abfa-136f-4835-a858-7f07c954b58c`). Cause is in the code config: `cloudflare.config.ts` never sets `worker.workersDev` / `worker.previewUrls`; with `domains: ["tomo.uchuu.dev"]` both default to false, and every production `cf deploy` (merge to main) re-POSTs `{enabled:false}` to `/workers/scripts/tomouchuu/subdomain`, undoing the dashboard toggle (cf prints a warning about it in the Workers Builds logs). `cf previews deploy` does not re-apply it. Same with the old wrangler.jsonc (never set `workers_dev`/`preview_urls`), so it predates #31. Proposed fix (not applied; offered to Thomas): in `cloudflare.config.ts` `worker`: `workersDev: false` (production stays on tomo.uchuu.dev only; `true` would add public `tomouchuu.<subdomain>.workers.dev`) and `previewUrls: true` (per-version URLs `<prefix>-tomouchuu.<subdomain>.workers.dev`, public unless Cloudflare Access protects them; cf will warn that previews are on while workers.dev is off). Unverified: whether the toggle Thomas sees is the Version-URL one vs the Worker Previews product's own setting, and whether the PR comment then shows a URL. If he says yes: small PR "Set previewUrls explicitly", verify after the next production deploy that the dashboard toggle stays on.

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
