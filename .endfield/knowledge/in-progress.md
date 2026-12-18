# In progress / open (as of 2026-12-18)

Main code head = `65c2747` (PR #35, merged by me on Thomas's go, 10 Dec 19:13 UTC); notes commits `[skip ci]` on top. Production deploy OK. Open issues: #14, #24, #33, #36. Open PRs: #34, #37.

## Working with Thomas now: #24 (README + About copy), started 18 Dec
Thomas asked me to read the current About page and README, quiz him on what he's doing now, and propose new copy in his voice. Done so far: read-only thread `mcp:908515ed-43f2-4246-a2ed-90142f2a7acc` dumped the current text (below). Next: he answers my quiz; I draft new copy for (a) `README.md` (profile), (b) the About page bio in `src/routes/about/+page.svelte` (hardcoded English, not in Paraglide, no Japanese version), (c) maybe the home `description` meta (`messages/en.json` + `ja.json`: "UI Engineer from Essex, UK." / 英国エセックス出身のUIエンジニアをしております。), (d) the `work[]` timeline in `personal.ts` (stale reed.co.uk present-tense text; the Web Security entry, "Using EmberJS..."). He reviews the drafts in chat; only then a worktree thread opens a PR (`Closes #24`, swarm line, visual change: screenshots of /about) and waits for his "merge it". Don't invent facts: every claim comes from his answers.
- Issue #24 text (his words): "I think we should probably update the GitHub readme and the about page for 26/27. So like talk about ai prompting, software used, models used, inspirations, what I'm building etc. Less final fantasy, more generic gaming".
- His voice (from the current copy): casual British, first person, parenthetical asides ("(sorry not sorry)", "(It also has a pretty good story too I guess)"), mild self-deprecation ("my attempts to learn the language are slow going"), "So hello there, I'm Thomas.", lowercase "japanese", "Wild but I think...", "comfy anime mascot", "kinda". Not corporate. Short paragraphs.
- Current README ("# Thomas / aka. Tom, Tomo, Tomouchuu"): frontend web dev, Essex/London, Web Security, EmberJS at work, React (Next/Tanstack), a little Solid, "messing most around in Svelte"; Japan 4 times a year, drumming, social media, previously FF14 (+ free trial blurb), "reach out on my socials". No links.
- Current About: UI engineer, React/Next/Tanstack, Ember at day job, Svelte/Solid/Cloudflare, TailwindCSS fan; Japan/idol music/aesthetics, slow language learning (own translation app, now Kagi, Duolingo); big FF14 paragraph (Bard/Dancer, ultimate clear, tomestone.gg link); drums, finger drumming in the office.
- Possibly stale (flagged by the thread): Svelte "playing around" vs the site now being SvelteKit 3; "4 times a year" (README) vs "a few times a year" (About); Kagi/Duolingo; location "Essex / London" vs "Essex, UK"; reed.co.uk entry in present tense; Twitter/X naming and old twitter.com link/icon; old itunes.apple.com profile link; resume PDF still published but link hidden; footer `uchuu.dev` 308s to www.uchuu.dev.

## Blacksmith runner rule (Thomas, 14 Dec; refined by Main; see `overview`)
- tomouchuu/tomouchuu STAYS on `ubuntu-latest` unless a run hits the billing error (then ask Thomas via Main about the app). busy-calendar (`/home/thomas/Projects/calendar`, one `ci.yml`, job `check-and-build`): move to `blacksmith-2vcpu-ubuntu-2404` on its next change (e.g. #14 starting). Mine.

## Check with Thomas
- **Dashboard Preview URLs toggle**: confirm it is still ON after the #35 production deploy (19:14 UTC, 10 Dec).
- **Preview URL in the PR comment (his hope for #34): still not showing.** Cloudflare bot posts no comment on #34/#35. Hypothesis: the PR-comment URL comes from the Worker Previews product (`cf previews deploy`), not `previewUrls`. Options: (1) `workersDev: true` (public `tomouchuu.<subdomain>.workers.dev`), (2) custom-domain previews via `domains: [{ hostname, production, previews }]`, (3) read the URL from the dashboard build page. A read-only study first. Unverified.

## Awaiting Thomas's go
- **PR #34 "Keep theme-color in sync with the chosen theme"** (closes #33), https://github.com/tomouchuu/tomouchuu/pull/34, branch `tm/theme-color-follows-resolved-theme` (head de53ba3, CI + Workers Builds pass, 96 tests), worktree `/home/thomas/.t3/worktrees/personal/tm-b3030777-ba3b36b86754b2dc`. NOT merged. After merge: verification thread, remove worktree + local branch, pull main, update notes (tests 96).
- **PR #37 "Exclude .endfield notes from Tailwind source scanning"** (closes #36), https://github.com/tomouchuu/tomouchuu/pull/37, branch `tm/exclude-endfield-tailwind-scan` (head 2b09bf7), worktree `/home/thomas/.t3/worktrees/personal/tm-ffac2ab0-4de97399dd8b440a`. CI and Workers Builds passed; mergeable. NOT merged (low priority). After merge: verification thread, remove worktree + local branch, pull main, add a gotcha line to `how-it-is-built` (Tailwind source exclusion).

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
