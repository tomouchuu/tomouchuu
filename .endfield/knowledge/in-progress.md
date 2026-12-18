# In progress / open (as of 2026-12-18)

Main code head = `65c2747` (PR #35, merged by me on Thomas's go, 10 Dec 19:13 UTC); notes commits `[skip ci]` on top. Production deploy OK. Open issues: #14, #24, #33, #36. Open PRs: #34, #37, #38.

## Awaiting Thomas's go
- **PR #38 "Update README and About page copy, add Japanese About"** (closes #24), https://github.com/tomouchuu/tomouchuu/pull/38, branch `tm/readme-about-copy-japanese` (head e7b1c79), thread `mcp:2a40b044-a53b-41b2-924a-eb3d50d260c8`, worktree `/home/thomas/.t3/worktrees/personal/tm-3240df01-1ed282b532d07712`. CI and Workers Builds passed; Cloudflare deployed a PREVIEW at https://ee2ee2a9-tomouchuu.tomouchuu.workers.dev (first time a preview URL shows up: so the PR-comment URL works now, probably thanks to `previewUrls`/the Preview URLs toggle staying on after #35; tell Thomas); GitHub says no conflicts (1 commit behind main, notes only). NOT merged: Thomas reviews the preview/screenshots (about-en-desktop, about-ja-desktop, about-en-mobile in `docs/screenshots/`) and the Japanese (my draft; native read wanted), says "merge it". Contents: README replaced verbatim; About bio moved to Paraglide en/ja (three paragraphs stored as pieces around the links/italics: inspirations, FF14, drums); X links titled "{name} on X"/"Xの{name}"; tomestone link kept; "soon"/"もうすぐ" italic; timeline: Web Security "(plus a bit of Lit and React)", reed.co.uk past tense; 103 tests (new en/ja About tests), check 0 errors + 2 known warnings, build and deploy dry-run OK. The thread didn't use the DeepSeek swarm (small). Svelte autofixer unavailable.
- After "merge it": pr_merge (rebase), root verification thread (CI, production deploy, live /about en and ja (how the locale switches: check), README rendering on github.com/tomouchuu), remove worktree + local branch, pull main, update notes (#24 closed, 103 tests; `how-it-is-built` tests count and About bio now in Paraglide), tell Perlica nothing.
- **PR #34 "Keep theme-color in sync with the chosen theme"** (closes #33), https://github.com/tomouchuu/tomouchuu/pull/34, branch `tm/theme-color-follows-resolved-theme` (head de53ba3, CI + Workers Builds pass, 96 tests), worktree `/home/thomas/.t3/worktrees/personal/tm-b3030777-ba3b36b86754b2dc`. NOT merged. After merge: verification thread, remove worktree + local branch, pull main, update notes.
- **PR #37 "Exclude .endfield notes from Tailwind source scanning"** (closes #36), https://github.com/tomouchuu/tomouchuu/pull/37, branch `tm/exclude-endfield-tailwind-scan` (head 2b09bf7), worktree `/home/thomas/.t3/worktrees/personal/tm-ffac2ab0-4de97399dd8b440a`. CI and Workers Builds passed; mergeable. NOT merged (low priority). After merge: verification thread, remove worktree + local branch, pull main, add a gotcha line to `how-it-is-built` (Tailwind source exclusion).
- The three PRs touch different files; the later ones may need a trivial rebase.

## Blacksmith runner rule (Thomas, 14 Dec; refined by Main; see `overview`)
- tomouchuu/tomouchuu STAYS on `ubuntu-latest` unless a run hits the billing error (then ask Thomas via Main about the app). busy-calendar (`/home/thomas/Projects/calendar`, one `ci.yml`, job `check-and-build`): move to `blacksmith-2vcpu-ubuntu-2404` on its next change (e.g. #14 starting). Mine.

## Waiting on Thomas
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in the Cloudflare dashboard (prod + Previews base-config): tidying only.
- **#14 Move busy-calendar's busy/free page here, archive busy-calendar** [large, planning]: open questions: page path, whether Effect comes along, who links to the old URL. Mine when he plans it.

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
