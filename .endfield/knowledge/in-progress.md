# In progress / open (as of 2026-12-18)

Main code head = `65c2747` (PR #35, merged by me on Thomas's go, 10 Dec 19:13 UTC); notes commits `[skip ci]` on top. Production deploy OK. Open issues: #14, #24, #33, #36. Open PRs: #34, #37.

## Running: #24 (README + About copy), Thomas approved the copy 18 Dec
Thomas approved the English README + About ("Sound ok") and the Japanese ("Looks fine"), with the names Sayucha/Aoko/Arisu/Nachika in hiragana (さゆちゃ、あおこ、ありす、なちか) in the Japanese text; other names stay Latin. Thread `mcp:2a40b044-a53b-41b2-924a-eb3d50d260c8` (worktree) is opening the PR "Update README and About page copy, add Japanese About" (`Closes #24`): README replaced; About bio moved into Paraglide (en + ja) with the four X links (https://x.com/theo, /kitlangton, /poteto, /trq212) and the tomestone link; timeline: Web Security "(plus a bit of Lit and React)", reed.co.uk to past tense; tests; screenshots of /about en/ja/mobile. NOT merged by the thread. When it reports: tell Thomas (my answer + Main), he reviews the screenshots/Japanese, says "merge it"; then merge (pr_merge, rebase), verification thread (CI, production deploy, live /about in en and ja, README on GitHub), remove worktree + local branch, pull main, update notes (#24 closed, tests count). The Japanese is my draft: a native read is wanted.
- Copy facts (his words; keep, don't invent): day-to-day "bit of ember, bit of lit/react (at work), whole load of typescript and claude"; "I'm just prompting for everything"; this site is "from the before times" (not prompted); building Endfield (bot + software factory), finance dashboard, ai-dashboard; tools: T3 Code + Claude, OpenAI, Grok, DeepSeek; inspirations Theo, Kit Langton, Poteto, Thariq; "Outside of tech inspirations, my main reason for living is Sayucha. Though Aoko, Arisu and Nachika keep me focused too" (Aoko/Arisu/Nachika are friends he drinks with, "kinda idols"); Japan a few times a year; Arknights: Endfield only; FF14 one line with "multiple ultimate clears"; finger drumming, new drum kit _soon_; keep employer name off. Voice: casual British first person, brackets/asides, "(sorry not sorry)". No em dashes in his copy.
- Not changed (not asked): meta description "UI Engineer from Essex, UK.", Twitter/old Apple Music links, resume PDF.

## Blacksmith runner rule (Thomas, 14 Dec; refined by Main; see `overview`)
- tomouchuu/tomouchuu STAYS on `ubuntu-latest` unless a run hits the billing error (then ask Thomas via Main about the app). busy-calendar (`/home/thomas/Projects/calendar`, one `ci.yml`, job `check-and-build`): move to `blacksmith-2vcpu-ubuntu-2404` on its next change (e.g. #14 starting). Mine.

## Check with Thomas
- **Dashboard Preview URLs toggle**: confirm it is still ON after the #35 production deploy (19:14 UTC, 10 Dec).
- **Preview URL in the PR comment (his hope for #34): still not showing.** Cloudflare bot posts no comment on #34/#35. Hypothesis: the PR-comment URL comes from the Worker Previews product (`cf previews deploy`), not `previewUrls`. Options: (1) `workersDev: true`, (2) custom-domain previews via `domains: [{ hostname, production, previews }]`, (3) read the URL from the dashboard build page. A read-only study first. Unverified.

## Awaiting Thomas's go
- **PR #34 "Keep theme-color in sync with the chosen theme"** (closes #33), https://github.com/tomouchuu/tomouchuu/pull/34, branch `tm/theme-color-follows-resolved-theme` (head de53ba3, CI + Workers Builds pass, 96 tests), worktree `/home/thomas/.t3/worktrees/personal/tm-b3030777-ba3b36b86754b2dc`. NOT merged. After merge: verification thread, remove worktree + local branch, pull main, update notes (tests 96).
- **PR #37 "Exclude .endfield notes from Tailwind source scanning"** (closes #36), https://github.com/tomouchuu/tomouchuu/pull/37, branch `tm/exclude-endfield-tailwind-scan` (head 2b09bf7), worktree `/home/thomas/.t3/worktrees/personal/tm-ffac2ab0-4de97399dd8b440a`. CI and Workers Builds passed; mergeable. NOT merged (low priority). After merge: verification thread, remove worktree + local branch, pull main, add a gotcha line to `how-it-is-built` (Tailwind source exclusion).
- The three open PRs (#34, #37, and the #24 one) touch different files; the later ones may need a trivial rebase.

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
