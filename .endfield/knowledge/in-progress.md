# In progress / open (as of 2026-12-10)

Main code head = `b4f0bfb` (PR #28 merged by Thomas, 10 Dec). Open issues: #14, #24, #29. Open PR: #30 (on hold).

## Running: wrangler → `cf` CLI migration (Thomas's ask, 10 Dec: "Hold that PR [#30], work with @Perlica to migrate from wrangler to the cf cli and stuff")
Findings (study thread `mcp:6466b32b-1b38-436d-a47c-8fc4d267b191`, Perlica's reply):
- `cf` = npm package `cf` 1.0.0 (GA 8 Dec 2026, github.com/cloudflare/cf, replaces wrangler eventually; needs Node ^22.23/^24.22/^26.12). Docs: developers.cloudflare.com/cf/ (wrangler/migrate, ci). Commands: `cf deploy [--prebuilt] [--dry-run]`, `cf previews deploy`, `cf dev`, `cf workers secrets update/delete`, `cf workers types` (→ `.cloudflare/types/index.d.ts`), `cf auth login`, `cf migrate` (clean git tree; writes `cloudflare.config.ts`, leaves `wrangler.jsonc`). `cf dev/build/deploy` do NOT read `wrangler.jsonc`; they need `cloudflare.config.ts`. No equivalent for `wrangler preview base-config secret put` (the site has no secrets, so irrelevant).
- **Blocker**: `cf migrate` refuses SvelteKit ("cf does not support SvelteKit projects yet"). adapter-cloudflare 7.2.9 (current) needs wrangler (getPlatformProxy). adapter 10.0.0 (8 Dec) reads `cloudflare.config.ts` via `@cloudflare/vite-plugin ^2` but requires `@sveltejs/kit ^3.4` (repo is on 2.70). Unverified: whether `cf migrate` accepts Kit 3 + adapter 10.
- Perlica (ops): `cf` not installed on miina; wrangler OAuth expired; no CLOUDFLARE_* token set (setlog/.env has empty ones); 1Password has only a dashboard login, no API token. So no one can read/change Workers Builds commands or delete secrets from the CLI; Thomas must use the dashboard (Workers & Pages → tomouchuu → Settings → Builds) or create an account-scoped token (Workers Scripts edit + Workers Builds read; Perlica never creates credentials). Worker name in dashboard must match config `name` (`tomouchuu`). Reminder issue uchuudev/issues#5.
- Plan: (1) PR "Upgrade to SvelteKit 3 and adapter-cloudflare 10" (thread `mcp:c116184d-e3b6-4d70-8678-6d7a2618da53`, started 10 Dec; includes a `cf migrate --dry-run` check on a /tmp copy; NOT merged; Thomas reviews). (2) If cf then accepts the project: second PR with `cf migrate` output (`cloudflare.config.ts`, delete `wrangler.jsonc`, scripts: `dev`/`preview:local` → `cf dev`, `deploy` → `cf deploy`, `preview` → `cf previews deploy`, `cf-typegen` → `cf workers types`, add `cf` devDependency, `.gitignore` `.cloudflare/`, `web-readme.md` lines ~25-30/42, my notes) and the dashboard commands switch (build `bun run build`, deploy `bunx cf deploy --prebuilt` or `bun run deploy`, preview `bunx cf previews deploy --prebuilt`) coordinated with Perlica/Thomas at merge time. Merge order risk: if the PR merges before dashboard commands are updated the old `wrangler deploy` fails (live site stays on last version); rollback = revert PR + restore dashboard commands (`cf workers deployments`/`wrangler rollback`). If cf still refuses SvelteKit: stop and tell Thomas (via Main) the choice: wait for cf SvelteKit support vs keep wrangler.
- Told Perlica (reply to m45899): hold, I'll message her when the migration PR and dashboard steps are ready.
- Open question for Thomas (via Main, once the Kit 3 PR exists): merge Kit 3 now just to unblock cf, or wait?

## Awaiting Thomas's go
- **PR #30 "Update outdated dependencies"** (closes #29) — ON HOLD per Thomas. https://github.com/tomouchuu/tomouchuu/pull/30, branch `tm/update-outdated-deps-29`, thread `mcp:7253e1f6-f023-45dc-9f24-f376333de1cc`, worktree `/home/thomas/.t3/worktrees/personal/tm-4eb93404-347633b6fc3ece77`. CI and Workers Builds passed. Bumps: svelte-check 4.7.9, tailwindcss + @tailwindcss/vite 4.3.5, @types/bun 1.4.5, vite-plugin-devtools-json 1.1.2, vitest + @vitest/browser(-playwright) 5.1.2, playwright 1.65.2, wrangler 4.172.1. Vite stays pinned at 8.3.1, `@types/node` ^24, no majors. It will conflict with the Kit 3 PR on package.json/bun.lock: whichever merges second needs a rebase.
- After it is eventually merged: root verification thread, update `how-it-is-built` versions.

## Waiting on Thomas
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in the Cloudflare dashboard (prod + Previews base-config): just tidying, nothing reads them; no credential exists for Perlica to do it.
- **#24 Update GitHub README and website About** [small, planning]: needs facts from him.
- **#14 Move busy-calendar's busy/free page here, archive busy-calendar** [large, planning]: open questions: page path, whether Effect comes along, who links to the old URL.

## Possible small follow-ups (only if Thomas wants)
- `theme-color` meta still follows only the OS setting; toggle icon shows System until hydration for visitors with a saved Light/Dark.
- Vite 8.3.1 → 8.4.x if the pin turns out to be unneeded.

## Small known cruft (mention only if relevant)
- Resume link hidden (`cv:` commented in `personal.ts`) but `static/thomas-moore-resume.pdf` still published.
- Stale reed.co.uk work entry in `personal.ts`: Thomas's call.
- `tsconfig.tsbuildinfo` (405 KB) is committed.
- ListenBrainz widget dropped the old "for the Nth time" play count.
