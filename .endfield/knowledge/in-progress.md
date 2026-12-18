# In progress / open (as of 2026-12-18)

Main code head = `1b2fb55` (PR #38 merged by me on Thomas's go, 18 Dec, rebase); notes commits `[skip ci]` on top. Open issues: #14, #33, #36 (#24 closed by #38). Open PRs: #34, #37.

## Running
- Verification thread `mcp:21f58079-e069-48af-8085-6894c90af72e` for #38: CI + production Workers Builds on main, live `/about` in English and Japanese (new copy present, old FF14 paragraph gone, four X links, tomestone link, hiragana names), `/api/personal` timeline edits, README on GitHub, removes worktree `tm-3240df01-1ed282b532d07712` + local branch `tm/readme-about-copy-japanese`, pulls main, check/test (expects 103 tests). Reports DEPLOY OK/FAILED. If fine: update notes only (tests 103; `how-it-is-built`: About bio now in Paraglide en/ja split around links; in `overview` history add Dec 18 #38 and drop #24 from "skip" lists).
- PR #38 shipped without its three `docs/screenshots/about-*.png` (Thomas asked to remove the doc screenshots before merging; the PR description images stay valid via commit-pinned URLs at e7b1c79). Older screenshots on main (`theme-*`, `kit3-*`, `listenbrainz-*`) are untouched: ask Thomas only if he wants those removed too.
- Preview URL: PR #38's Cloudflare preview deployed at https://ee2ee2a9-tomouchuu.tomouchuu.workers.dev: so the PR-comment/preview URL now works (the earlier "no preview URL" problem on #34/#35 seems resolved after #35's `previewUrls: true`). Tell Thomas once if it matters.

## Awaiting Thomas's go
- **PR #34 "Keep theme-color in sync with the chosen theme"** (closes #33), https://github.com/tomouchuu/tomouchuu/pull/34, branch `tm/theme-color-follows-resolved-theme` (head de53ba3, CI + Workers Builds pass, 96 tests), worktree `/home/thomas/.t3/worktrees/personal/tm-b3030777-ba3b36b86754b2dc`. NOT merged. After merge: verification thread, remove worktree + local branch, pull main, update notes. It now has a preview URL too (Workers Builds comment). May need a rebase on main after #38 (different files, trivial).
- **PR #37 "Exclude .endfield notes from Tailwind source scanning"** (closes #36), https://github.com/tomouchuu/tomouchuu/pull/37, branch `tm/exclude-endfield-tailwind-scan` (head 2b09bf7), worktree `/home/thomas/.t3/worktrees/personal/tm-ffac2ab0-4de97399dd8b440a`. CI and Workers Builds passed; mergeable. NOT merged (low priority). After merge: verification thread, remove worktree + local branch, pull main, add a gotcha line to `how-it-is-built` (Tailwind source exclusion).

## Blacksmith runner rule (Thomas, 14 Dec; refined by Main; see `overview`)
- tomouchuu/tomouchuu STAYS on `ubuntu-latest` unless a run hits the billing error (then ask Thomas via Main about the app). busy-calendar (`/home/thomas/Projects/calendar`, one `ci.yml`, job `check-and-build`): move to `blacksmith-2vcpu-ubuntu-2404` on its next change (e.g. #14 starting). Mine.

## Waiting on Thomas
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in the Cloudflare dashboard (prod + Previews base-config): tidying only.
- **#14 Move busy-calendar's busy/free page here, archive busy-calendar** [large, planning]: open questions: page path, whether Effect comes along, who links to the old URL. Mine when he plans it.
- Japanese About text: my draft, he said it "looks fine"; a native read by someone else is optional.

## Possible small follow-ups (only if Thomas wants; none filed)
- Toggle icon shows System until hydration for visitors with a saved Light/Dark.
- Vite pin 8.3.1 (no recorded reason; 8.4.x exists): separate decision.
- `.gitignore:7` still lists `.wrangler` (harmless).
- About 10 old local `tm/*` / `autonomous/*` branches in the miina checkout (harmless; delete on request).

## Small known cruft (mention only if relevant)
- Resume link hidden (`cv:` commented in `personal.ts`) but `static/thomas-moore-resume.pdf` still published.
- `tsconfig.tsbuildinfo` (405 KB) is committed.
- ListenBrainz widget dropped the old "for the Nth time" play count.
- Twitter link/icon is the old twitter.com bird; Apple Music link uses the old itunes.apple.com profile format; footer `uchuu.dev` 308s to www.uchuu.dev (all noted, none requested).
