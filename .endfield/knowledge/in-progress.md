# In progress / open (as of 2026-12-10, afternoon)

Main code head = `db01b56` (PR #31 merged 10 Dec 15:23 UTC; notes commits `[skip ci]` on top). Production deploy via `cf deploy` verified OK. PR #30 closed as superseded. Cleanup after #31 done (worktree + local branch removed, stale svelte-check cache deleted, `bun run check` in the main checkout = 0 errors). Open issues: #14, #24, #29.

## Awaiting Thomas's go
- **PR #32 "Update minor dependencies and fix shadcn alias"** (closes #29), https://github.com/tomouchuu/tomouchuu/pull/32, branch `tm/update-minor-deps-shadcn-alias` (head eda503e), thread `mcp:362ee38c-fc9d-4c80-9ea8-e792e1d803cc`, worktree `/home/thomas/.t3/worktrees/personal/tm-bf110b58-b5d3e0e0dbfde26e`. CI and Workers Builds (`bun run preview` = `cf previews deploy`) passed; merges cleanly. NOT merged (maintenance PR; wait for "merge it"). Contents: `components.json` aliases `$lib` → `#lib` (shadcn-svelte 1.8.2 reads package.json `imports`; `add card` verified in a throwaway copy), tailwindcss + @tailwindcss/vite 4.3.5, @types/bun 1.4.5, vite-plugin-devtools-json 1.1.2, vitest + @vitest/browser(-playwright) 5.1.2, playwright 1.65.2, `vitest-setup-client.ts` type fixed (reference moved to `@vitest/browser-playwright`) and the file added to tsconfig `include` so `check` covers it. Not changed: svelte-check (already 4.7.9), cf (1.0.0 latest), Vite pin 8.3.1 (8.4.2 exists), `@types/node` ^24, no majors (TypeScript 7, tailwind-variants 4, paraglide 3).
- After "merge it": pr_merge (rebase), root verification thread (CI, Workers Builds production deploy, live routes, new-vs-old asset hashes, theme check), remove worktrees `tm-bf110b58-b5d3e0e0dbfde26e` and the closed #30's `tm-4eb93404-347633b6fc3ece77` (+ local branches), pull main, update versions in `how-it-is-built`, close-out note. #29 closes with the PR.

## Waiting on Thomas
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in the Cloudflare dashboard (prod + Previews base-config): tidying only (nothing reads them).
- **#24 Update GitHub README and website About** [small, planning]: needs facts from him.
- **#14 Move busy-calendar's busy/free page here, archive busy-calendar** [large, planning]: open questions: page path, whether Effect comes along, who links to the old URL.

## Possible small follow-ups (only if Thomas wants)
- `theme-color` meta still follows only the OS setting; toggle icon shows System until hydration for visitors with a saved Light/Dark.
- Vite pin 8.3.1 (no recorded reason; 8.4.x exists): a separate decision.
- `.gitignore:7` still lists `.wrangler` (harmless).

## Small known cruft (mention only if relevant)
- Resume link hidden (`cv:` commented in `personal.ts`) but `static/thomas-moore-resume.pdf` still published.
- Stale reed.co.uk work entry in `personal.ts`: Thomas's call.
- `tsconfig.tsbuildinfo` (405 KB) is committed.
- ListenBrainz widget dropped the old "for the Nth time" play count.
