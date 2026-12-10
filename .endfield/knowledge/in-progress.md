# In progress / open (as of 2026-12-10)

PR #31 (SvelteKit 3 + adapter-cloudflare 10 + wrangler → cf migration) was merged by me on Thomas's "Merge it": rebase-merged as db01b56 (2 checks passed). Open issues: #14, #24, #29. Open PR: #30 (to be closed by the verification thread as superseded).

## Running now
- Verification thread `mcp:e2abeafb-8056-4e24-b014-887697ec58dd` (started after the merge): checks CI on main, the FIRST production deploy through `cf deploy` (Workers Builds production check on main's head; full log only in the dashboard), live routes + whether the new build is live, theme dark/light check, ListenBrainz widget; removes worktree `tm-4a039685-74261f68f472a737` + local branch; pulls main and runs check/test; closes PR #30 with a comment; lists stale mentions of `$lib`/wrangler/svelte.config.js in AGENTS.md, README.md, web-readme.md, `components.json`. It reports "DEPLOY OK" or "DEPLOY FAILED" at the top. If DEPLOY FAILED: live site should still be on the previous version; tell Thomas via my answer at once, investigate (likely `cf deploy` needs `--force` over the wrangler-created Worker, or token scope), fix with a small PR or revert #31 (revert PR + dashboard preview command can stay `bun run preview`, but the revert restores `wrangler deploy`/`wrangler.jsonc`).
- Then: tell Perlica (ops) the deploy path is now `cf deploy` and that #31 merged (she asked to be told); update `how-it-is-built` (Kit 3.5, adapter 10, `cf` 1.0, `#lib`, scripts, no `wrangler.jsonc`, `cloudflare.config.ts`, `svelte.config.js` folded into `vite.config.ts`, Workers Builds commands: build `bun run build`, deploy `bun run deploy` = `cf deploy`, preview `bun run preview` = `cf previews deploy`; wrangler removed; `.bunfig.toml` `[run] bun = true` runs cf under Bun), `overview` history, this note, AGENTS.md mentions via a small PR if stale.
- Follow-ups after verification: (1) small PR: `components.json` `$lib` → `#lib`, stale doc mentions, the `vitest-setup-client.ts` type error excluded from check; (2) redo the remaining minor bumps from closed #30 on top of main (svelte-check, tailwind/@tailwindcss/vite, @types/bun, vite-plugin-devtools-json, vitest + @vitest/browser(-playwright), playwright) as a fresh PR closing #29 (wrangler is gone, Vite pin 8.3.1 was kept in #31 since Kit 3 only needs ^8.0.12).

## Waiting on Thomas
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in the Cloudflare dashboard (prod + Previews base-config): tidying only (the Worker reads none).
- **#24 Update GitHub README and website About** [small, planning]: needs facts from him.
- **#14 Move busy-calendar's busy/free page here, archive busy-calendar** [large, planning]: open questions: page path, whether Effect comes along, who links to the old URL.

## Possible small follow-ups (only if Thomas wants)
- `theme-color` meta still follows only the OS setting; toggle icon shows System until hydration for visitors with a saved Light/Dark.

## Small known cruft (mention only if relevant)
- Resume link hidden (`cv:` commented in `personal.ts`) but `static/thomas-moore-resume.pdf` still published.
- Stale reed.co.uk work entry in `personal.ts`: Thomas's call.
- `tsconfig.tsbuildinfo` (405 KB) is committed.
- ListenBrainz widget dropped the old "for the Nth time" play count.
- Worktree of closed #30 `/home/thomas/.t3/worktrees/personal/tm-4eb93404-347633b6fc3ece77` still exists; remove it once I redo the bumps or Thomas says.
