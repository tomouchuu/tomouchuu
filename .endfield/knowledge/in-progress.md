# In progress / open (as of 2026-12-10, evening)

Main code head = `65c2747` (PR #35, merged by me on Thomas's go, 10 Dec 19:13 UTC); notes commits `[skip ci]` on top. Production deploy OK. Open issues: #14, #24, #33, #36. Open PRs: #34, #37.

## Check with Thomas
- **Dashboard Preview URLs toggle**: confirm it is still ON after the #35 production deploy (19:14 UTC). Real proof that `previewUrls: true` fixed the reset. If OFF again: look at the dashboard deploy log.
- **Preview URL in the PR comment (his hope for #34): still not showing.** After #35 and the rebase of #34 (head de53ba3), CI and Workers Builds pass but the Cloudflare bot posted NO comment on #34 (or #35); the check text has only a build ID + dashboard link (`.../previews/tm-theme-color-follows-resolved-theme/builds/<id>`), no URL. The only bot comment ever was on #28 (02:46 UTC) saying: "No Preview URL was reported. This is likely because workers.dev previews are disabled and no custom domain is enabled for previews." Hypothesis: the PR-comment URL comes from the Worker Previews product (`cf previews deploy`), which uses a workers.dev preview subdomain or a custom-domain preview hostname, NOT the Version-URL `previewUrls` setting. Options to offer Thomas: (1) `workersDev: true` (also exposes production at `tomouchuu.<subdomain>.workers.dev`; public unless Cloudflare Access), (2) custom-domain previews via `domains: [{ hostname, production, previews }]` in `cloudflare.config.ts` (per the cf types; needs DNS/cert on Cloudflare's side, Thomas's dashboard), (3) just read the preview URL from the dashboard build page. A read-only study first (cf previews docs + types) before changing config. Unverified: all of this.

## Awaiting Thomas's go
- **PR #34 "Keep theme-color in sync with the chosen theme"** (closes #33), https://github.com/tomouchuu/tomouchuu/pull/34, branch `tm/theme-color-follows-resolved-theme` (head de53ba3, rebased, CI + Workers Builds pass, 96 tests), worktree `/home/thomas/.t3/worktrees/personal/tm-b3030777-ba3b36b86754b2dc`. NOT merged. After merge: verification thread, remove worktree + local branch, pull main, update notes (tests 96).
- **PR #37 "Exclude .endfield notes from Tailwind source scanning"** (closes #36), https://github.com/tomouchuu/tomouchuu/pull/37, branch `tm/exclude-endfield-tailwind-scan` (head 2b09bf7), thread `mcp:5076ddc7-3ef1-4d3b-abef-47cae1790c6b`, worktree `/home/thomas/.t3/worktrees/personal/tm-ffac2ab0-4de97399dd8b440a`. CI and Workers Builds passed; mergeable. `@source not` excludes `.endfield` and root `*.md` (docs/ still scanned); CSS hash stable across notes edits; hashes change once on its deploy. NOT merged (low priority). After merge: verification thread, remove worktree + local branch, pull main, add a gotcha line to `how-it-is-built` (Tailwind source exclusion).
- Both PRs touch different files; the second to merge may need a trivial rebase.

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
