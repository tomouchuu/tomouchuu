# In progress / open (as of 2026-12-10, afternoon)

Main code head = `db01b56` (PR #31 merged 10 Dec 15:23 UTC; notes commits `[skip ci]` on top). Production deploy via `cf deploy` verified OK (CI success, Workers Builds build 87a0965e, live site serves the new build, routes 200, dark/light check, ListenBrainz widget renders). PR #30 closed as superseded (branch stays on GitHub). Open issues: #14, #24, #29. Perlica told (m46473) about the new deploy path.

## Running now
- **Cleanup thread** `mcp:7935e97b-4633-495b-8f46-9558ac43d6ac`: force-removes the leftover #31 worktree `tm-4a039685-74261f68f472a737` (only an old copy of my notes uncommitted there) and deletes local branch `tm/upgrade-sveltekit-3-adapter-cloudflare-10`; deletes the stale ignored `.svelte-kit/.svelte-check` cache in the main checkout (it made `bun run check` fail locally with 2 errors about the deleted `last-fm` component; a fresh clone gives 0 errors); removes /tmp scratch dirs. Check the report.
- **Follow-up PR thread** `mcp:362ee38c-fc9d-4c80-9ea8-e792e1d803cc` (worktree): "Update minor dependencies and fix shadcn alias", `Closes #29`: `components.json` `$lib` → `#lib`, minor bumps redone on top of main (svelte-check, tailwind + @tailwindcss/vite, @types/bun, vite-plugin-devtools-json, vitest + @vitest/browser(-playwright), playwright, cf if newer), Vite pin and `@types/node` ^24 kept, no majors, fix the `vitest-setup-client.ts` type error if small. Not merged by the thread. It's an infra/maintenance PR: wait for Thomas's go (or merge on green CI if he has said maintenance PRs may merge; he hasn't). Then root verification thread, remove worktree, update notes (versions), close #29 via the PR.
- Remaining stale-docs finding from the verification: `.gitignore:7` still lists `.wrangler` (harmless; may drop it in a later PR); AGENTS.md, README.md, web-readme.md are clean.

## Waiting on Thomas
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in the Cloudflare dashboard (prod + Previews base-config): tidying only (nothing reads them).
- **#24 Update GitHub README and website About** [small, planning]: needs facts from him.
- **#14 Move busy-calendar's busy/free page here, archive busy-calendar** [large, planning]: open questions: page path, whether Effect comes along, who links to the old URL.

## Possible small follow-ups (only if Thomas wants)
- `theme-color` meta still follows only the OS setting; toggle icon shows System until hydration for visitors with a saved Light/Dark.
- Vite pin 8.3.1 (no recorded reason; 8.4.x exists): a separate decision.

## Small known cruft (mention only if relevant)
- Resume link hidden (`cv:` commented in `personal.ts`) but `static/thomas-moore-resume.pdf` still published.
- Stale reed.co.uk work entry in `personal.ts`: Thomas's call.
- `tsconfig.tsbuildinfo` (405 KB) is committed.
- ListenBrainz widget dropped the old "for the Nth time" play count.
- Worktree of closed #30 `/home/thomas/.t3/worktrees/personal/tm-4eb93404-347633b6fc3ece77` (branch `tm/update-outdated-deps-29`) still exists: remove it once the new bumps PR lands.
