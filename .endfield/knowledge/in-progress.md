# In progress / open (as of 2026-12-10)

Main code head = `b4f0bfb` (PR #28 merged by Thomas, 10 Dec). Open issues: #14, #24, #29. Open PRs: #30 (on hold), #31 (draft).

## Running: wrangler → `cf` CLI migration (Thomas's ask, 10 Dec: "Hold that PR [#30], work with @Perlica to migrate from wrangler to the cf cli and stuff")
Background (study `mcp:6466b32b-1b38-436d-a47c-8fc4d267b191`, Perlica's reply):
- `cf` = npm `cf` 1.0.0 (GA 8 Dec 2026, github.com/cloudflare/cf; needs Node ^22.23/^24.22/^26.12, miina has 24.21 so scratch runs need another Node). Docs developers.cloudflare.com/cf/. Commands: `cf build`, `cf deploy [--prebuilt] [--dry-run]`, `cf previews deploy`, `cf dev`, `cf workers secrets update/delete`, `cf workers types`, `cf auth login`, `cf migrate`. `cf` reads `cloudflare.config.ts`, not `wrangler.jsonc`.
- Perlica (ops): no `cf`, wrangler OAuth expired, no Cloudflare API token anywhere (1Password has only a dashboard login). Thomas must change Workers Builds commands in the dashboard himself (Workers & Pages → tomouchuu → Settings → Builds), or create an account-scoped token (Workers Scripts edit + Workers Builds read) for Perlica. Worker name must stay `tomouchuu`. Perlica is holding until I send the exact commands + merge timing. Reminder issue uchuudev/issues#5.
- **Draft PR #31 "Upgrade to SvelteKit 3 and adapter-cloudflare 10"** (https://github.com/tomouchuu/tomouchuu/pull/31, branch `tm/upgrade-sveltekit-3-adapter-cloudflare-10`, head a722ba0, thread `mcp:c116184d-e3b6-4d70-8678-6d7a2618da53`, worktree `/home/thomas/.t3/worktrees/personal/tm-4a039685-74261f68f472a737`). Kit 3.5.2, adapter 10.0.0, svelte 5.60.2, vite-plugin-svelte 7.3.3, `@cloudflare/config` dev dep, `svelte.config.js` folded into `vite.config.ts`, `$lib` → `#lib` (41 files), `$app/environment` → `$app/env`, Paraglide hook changed (Kit 3 request read-only), cookie override removed, new `cloudflare.config.ts` mirroring wrangler.jsonc. check/test/build OK, 84 tests, screenshots identical. CI passed, **Workers Builds FAILED** (expected: adapter 10 no longer writes `.svelte-kit/cloudflare/_worker.js`, output goes to `.cloudflare/output/v1/` for `cf deploy`; `wrangler deploy` can't deploy it; wrangler ≥4.150 refuses to deploy when `.cloudflare/output` exists). DO NOT MERGE as is: it would break production deploys. Left unchanged: `components.json` still `$lib`; `vitest-setup-client.ts` type error excluded from check.
- `cf migrate --dry-run` on the Kit 3 + adapter 10 copy still says "cf does not support SvelteKit projects yet" (run with Node engine check off, indicative).
- Options: (a) Kit 3 + **adapter 9.1.0** now (wrangler deploys keep working; only change is removing `main` from wrangler.jsonc; tested in a scratch copy), adapter 10 later with the cf switch; (b) grow #31 into the full cf migration by hand (scripts → `cf`, delete wrangler.jsonc, Perlica/Thomas switch the three dashboard commands at merge time).
- **Now running**: follow-up experiment in the #31 thread (sent 10 Dec): can `cf build`, `cf deploy --dry-run`, `cf dev` work directly on the branch (with a Node ≥24.22 from /tmp), what option (b) would change exactly, the Workers Builds image's Node version, recommendation (a) vs (b). If (b) works end to end it may push a small commit.
- After that report: tell Thomas (via my answer / Main) the recommendation and the decision; if (b): message Perlica the exact dashboard commands + timing; if (a): new PR for Kit 3 + adapter 9.1 only, and close/convert #31; PR #30 gets rebased afterwards (conflicts with #31 on package.json/bun.lock).

## Awaiting Thomas's go
- **PR #30 "Update outdated dependencies"** (closes #29) — ON HOLD per Thomas. https://github.com/tomouchuu/tomouchuu/pull/30, branch `tm/update-outdated-deps-29`, thread `mcp:7253e1f6-f023-45dc-9f24-f376333de1cc`, worktree `/home/thomas/.t3/worktrees/personal/tm-4eb93404-347633b6fc3ece77`. CI and Workers Builds passed. Bumps: svelte-check 4.7.9, tailwindcss + @tailwindcss/vite 4.3.5, @types/bun 1.4.5, vite-plugin-devtools-json 1.1.2, vitest + @vitest/browser(-playwright) 5.1.2, playwright 1.65.2, wrangler 4.172.1 (note: wrangler ≥4.150 refuses to deploy over adapter 10's output, so it matters for option b). Vite pinned 8.3.1, `@types/node` ^24, no majors. Conflicts with #31 in package.json/bun.lock.
- After it is eventually merged: root verification thread, update `how-it-is-built` versions.

## Waiting on Thomas
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in the Cloudflare dashboard (prod + Previews base-config): tidying only.
- **#24 Update GitHub README and website About** [small, planning]: needs facts from him.
- **#14 Move busy-calendar's busy/free page here, archive busy-calendar** [large, planning]: open questions: page path, whether Effect comes along, who links to the old URL.

## Possible small follow-ups (only if Thomas wants)
- `theme-color` meta still follows only the OS setting; toggle icon shows System until hydration for visitors with a saved Light/Dark.

## Small known cruft (mention only if relevant)
- Resume link hidden (`cv:` commented in `personal.ts`) but `static/thomas-moore-resume.pdf` still published.
- Stale reed.co.uk work entry in `personal.ts`: Thomas's call.
- `tsconfig.tsbuildinfo` (405 KB) is committed.
- ListenBrainz widget dropped the old "for the Nth time" play count.
