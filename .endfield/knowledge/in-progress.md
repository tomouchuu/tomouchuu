# In progress / open (as of 2026-12-10)

Main code head = `8a9dd4b` (PR #26), CI and Workers Builds green, live site verified. Open issues: #14, #24, #27.

## Awaiting Thomas's review
- **PR #28 "Add a System option to the theme switcher"** (closes #27), https://github.com/tomouchuu/tomouchuu/pull/28, branch `tm/add-system-theme-option` (head 1be318f), thread `mcp:574879a3-b93c-4b5e-ac12-e4500badae7f`, worktree `/home/thomas/.t3/worktrees/personal/tm-89eb18da-0df7e5d5f459257c`. CI (53 s) and Workers Builds passed. NOT merged: visible change, wait for Thomas's "merge it", then pr_merge (rebase), launch a root verification thread (CI, deploy, live site, remove that worktree + local branch, pull main), update notes.
- What it does: single icon button cycling Light → Dark → System (sun/moon/monitor icons, translated aria label en/ja); System is the default and follows the OS live; nothing stored until the visitor clicks; inline script in `src/app.html` sets the `.dark` class before first paint; storage key unchanged so old "light"/"dark" work. Removed the `mode-watcher` dependency (it wrote storage on every load) in favour of `src/lib/theme` + a `ThemeWatcher` component in the layout. 84 tests in 17 files. Six screenshots `docs/screenshots/theme-*.png`.
- Caveats noted in the PR: for a saved Light/Dark the icon shows System until hydration; the `theme-color` meta still follows only the OS (toolbar colour may mismatch a manual choice): possible small follow-up.

## Waiting on Thomas
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in Cloudflare: production (`wrangler secret delete LASTFM_API_KEY`) and the Previews base-config secret. His (or Perlica's) job; remind once, lightly, if it comes up.
- **#24 Update GitHub README and website About** [small, planning]: refresh for 26/27: AI prompting, software and models used, inspirations, current projects; less FF14, more general gaming. Blocked on what he wants to say about himself.
- **#14 Move busy-calendar's busy/free page here, archive busy-calendar** [large, planning]: bring CalDAV code (with Effect pilot + tests), Fastmail creds as Worker secrets, redirect `busy-calendar.uchuu.dev`, archive repo. Open questions: page path, whether Effect comes along, who links to the old URL. Mine when he plans it (busy-calendar's T3 project is "calendar").

## Small known cruft (no issue filed; mention only if relevant)
- Resume link hidden (`cv:` commented in `personal.ts`) but `static/thomas-moore-resume.pdf` still published.
- Stale reed.co.uk work entry ("moving to react") in `personal.ts`: Thomas's call.
- `tsconfig.tsbuildinfo` (405 KB) is committed.
- ListenBrainz widget dropped the old "for the Nth time" play count (no cheap equivalent).
- Outdated deps: wrangler 4.145→4.172, vitest 5.0.3→5.1.2, playwright 1.63→1.65, vite pin 8.3.1 (8.4.2 out), svelte-check, minor tailwind/@types/bun bumps. A dependency-update PR is a reasonable pick once #28 is merged.
