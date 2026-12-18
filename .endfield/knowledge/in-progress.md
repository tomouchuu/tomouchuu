# In progress / open (as of 2026-12-18)

Main code head = `65c2747` (PR #35, merged by me on Thomas's go, 10 Dec 19:13 UTC); notes commits `[skip ci]` on top. Production deploy OK. Open issues: #14, #24, #33, #36. Open PRs: #34, #37.

## Working with Thomas now: #24 (README + About copy), started 18 Dec
State: Thomas answered my quiz; I drafted README + About (EN, v2 with his corrections) + Japanese About draft; he has NOT yet approved the v2/Japanese text. Next: he approves/edits, then ONE worktree thread (swarm line) opens a PR `Closes tomouchuu/tomouchuu#24`, NOT merged by the thread, wait for his "merge it". Verification afterwards as usual.
Decisions/facts from Thomas (his words, don't invent beyond them):
- Day to day: "bit of ember, bit of lit/react (at work), whole load of typescript and claude". "I wouldn't say I'm much of anything now since I'm just prompting for everything". The personal site itself was NOT prompted: "it was in the before times" (SvelteKit + Elysia + Cloudflare).
- Building: Endfield (bot + software factory), finance (overview of how much he spends), ai-dashboard (usage over time, limits). Approach: "I tell it what I want, not how, give them tasks, autonomous job creation". Tools/models: Endfield, T3 Code, Claude + OpenAI + Grok + DeepSeek (software list covered by that).
- Tech inspirations: Theo, Kit Langton, Poteto, Thariq, with LINKS TO X (verified handles: https://x.com/theo, https://x.com/kitlangton, https://x.com/poteto, https://x.com/trq212; Thariq's GitHub login is ThariqS). Outside of tech: wording: "Outside of tech inspirations, my main reason for living is Sayucha. Though Aoko, Arisu and Nachika keep me focused too" (Aoko/Arisu/Nachika are "kinda idols, but more friends I drink with"; so don't say "for the idols" about Japan trips).
- Japan: still "a few times a year". Language-learning sentence (own translation app, now Kagi, Duolingo): "I mean true" = still true.
- Gaming: "Arknights: Endfield only"; FF14 down to one line: "with multiple ultimate clears to show for it" (Bard/Dancer support; tomestone.gg character link stays: https://tomestone.gg/character/16899179/tomo-uchuu).
- Drums: still finger drumming in the office, "new drum kit _soon_".
- Location "Essex / London" fine; keep employer name off (stay "Web Security"); About page gets a Japanese version ("Sure": move the bio into Paraglide with en/ja, links inside the text via split strings); timeline: reed.co.uk to past tense (still wanted), Ahead4 etc. stay, Web Security entry gets "(plus a bit of Lit and React)"; meta description "UI Engineer from Essex, UK." unchanged; the "it even keeps an eye on this site" nod to Endfield: "Nice" (keep); "Yup" to the Arknights: Endfield mention.
- Japanese draft: polite です/ます (matches the existing site Japanese), names left in Latin letters (open question to Thomas: kana for any?), "絶（アルティメット）", "吟遊詩人や踊り子". Native check suggested.
- Voice: casual British first person, brackets/asides, mild self-deprecation, "So hello there, I'm Thomas.", "(sorry not sorry)", lowercase "japanese". Don't use em dashes in his copy.
- PR contents: `README.md`, `src/routes/about/+page.svelte` (+ Paraglide `messages/en.json`/`ja.json`), timeline strings in `src/routes/api/[...slugs]/personal.ts`, screenshots of /about in en and ja committed under `docs/screenshots/` and linked by commit-pinned URL; tests updated if any assert the old text; `bun run check`/`test`/`build`.

## Blacksmith runner rule (Thomas, 14 Dec; refined by Main; see `overview`)
- tomouchuu/tomouchuu STAYS on `ubuntu-latest` unless a run hits the billing error (then ask Thomas via Main about the app). busy-calendar (`/home/thomas/Projects/calendar`, one `ci.yml`, job `check-and-build`): move to `blacksmith-2vcpu-ubuntu-2404` on its next change (e.g. #14 starting). Mine.

## Check with Thomas
- **Dashboard Preview URLs toggle**: confirm it is still ON after the #35 production deploy (19:14 UTC, 10 Dec).
- **Preview URL in the PR comment (his hope for #34): still not showing.** Cloudflare bot posts no comment on #34/#35. Hypothesis: the PR-comment URL comes from the Worker Previews product (`cf previews deploy`), not `previewUrls`. Options: (1) `workersDev: true`, (2) custom-domain previews via `domains: [{ hostname, production, previews }]`, (3) read the URL from the dashboard build page. A read-only study first. Unverified.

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
- Twitter link/icon is the old twitter.com bird; Apple Music link uses the old itunes.apple.com profile format; footer `uchuu.dev` 308s to www.uchuu.dev (all noted, none requested).
