# In progress / open (as of 2026-12-14)

Main code head = `65c2747` (PR #35, merged by me on Thomas's go, 10 Dec 19:13 UTC); notes commits `[skip ci]` on top. Production deploy OK. Open issues: #14, #24, #33, #36. Open PRs: #34, #37.

## Blacksmith runner rule (Thomas, 14 Dec; see `overview`)
- Check 14 Dec (thread `mcp:628ea47f-d4fd-4fee-8692-7f26c603a3b7`, read-only): `tomouchuu/tomouchuu` has one workflow, `ci.yml` (push to main + PR to main), one job `ci` on `runs-on: ubuntu-latest`. All 48 runs ever (last CI run 10 Dec, before the rule; commits since are `[skip ci]`) used GitHub-hosted runners and passed, no billing annotations. Could NOT tell whether the Blacksmith app is installed on the `tomouchuu` user account (API calls 403/401; no run on any tomouchuu repo ever used a blacksmith runner; Thomas can check github.com/settings/installations). So NOT switched. Reported to Main (14 Dec): waiting for Thomas to confirm the app is installed on `tomouchuu` (or to say go anyway); a wrong switch would leave CI queued forever. Once confirmed: change `ci.yml` job `ci` to `blacksmith-2vcpu-ubuntu-2404` in a small PR (or inside the next PR), and note that the Blacksmith runner also needs `bun`/Playwright steps to keep working (the workflow uses setup-bun and Playwright cache; test on the PR). If the next PR's CI (#34/#37 rebase, or any new push) fails on GitHub-hosted runners with a billing/spending-limit annotation, switch immediately (if the app is present) and tell Main.
- busy-calendar (`/home/thomas/Projects/calendar`, uchuudev/busy-calendar): one workflow `ci.yml` (push main + `pull_request:` any branch), job `check-and-build` on `ubuntu-latest`, no macOS jobs. Blacksmith is installed on uchuudev, so when #14 starts (or any change there) move it to `blacksmith-2vcpu-ubuntu-2404` first.

## Check with Thomas
- **Dashboard Preview URLs toggle**: confirm it is still ON after the #35 production deploy (19:14 UTC, 10 Dec). Real proof that `previewUrls: true` fixed the reset.
- **Preview URL in the PR comment (his hope for #34): still not showing.** The Cloudflare bot posts no comment on #34/#35; check text has only a build ID + dashboard link. The only bot comment ever was on #28 ("No Preview URL was reported... workers.dev previews are disabled and no custom domain is enabled for previews"). Hypothesis: the PR-comment URL comes from the Worker Previews product (`cf previews deploy`), not the Version-URL `previewUrls` setting. Options: (1) `workersDev: true` (also public `tomouchuu.<subdomain>.workers.dev`), (2) custom-domain previews via `domains: [{ hostname, production, previews }]` (DNS/cert in Thomas's dashboard), (3) read the URL from the dashboard build page. A read-only study first. Unverified.

## Awaiting Thomas's go
- **PR #34 "Keep theme-color in sync with the chosen theme"** (closes #33), https://github.com/tomouchuu/tomouchuu/pull/34, branch `tm/theme-color-follows-resolved-theme` (head de53ba3, rebased, CI + Workers Builds pass, 96 tests), worktree `/home/thomas/.t3/worktrees/personal/tm-b3030777-ba3b36b86754b2dc`. NOT merged. After merge: verification thread, remove worktree + local branch, pull main, update notes (tests 96).
- **PR #37 "Exclude .endfield notes from Tailwind source scanning"** (closes #36), https://github.com/tomouchuu/tomouchuu/pull/37, branch `tm/exclude-endfield-tailwind-scan` (head 2b09bf7), thread `mcp:5076ddc7-3ef1-4d3b-abef-47cae1790c6b`, worktree `/home/thomas/.t3/worktrees/personal/tm-ffac2ab0-4de97399dd8b440a`. CI and Workers Builds passed; mergeable. NOT merged (low priority). After merge: verification thread, remove worktree + local branch, pull main, add a gotcha line to `how-it-is-built` (Tailwind source exclusion).
- Both PRs touch different files; the second to merge may need a trivial rebase.

## Waiting on Thomas
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in the Cloudflare dashboard (prod + Previews base-config): tidying only.
- **#24 Update GitHub README and website About** [small, planning]: needs facts from him; I have declined to invent them.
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
