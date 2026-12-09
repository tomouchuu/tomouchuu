# personal (tomouchuu/tomouchuu): overview

Thomas's GitHub profile README and personal site. Repo `tomouchuu/tomouchuu` (user account, not uchuudev). Checkout on miina: `/home/thomas/Projects/personal` (T3 project "personal", id 085d0a1e-0128-49c5-a469-863eb9851def).

- Site is a Cloudflare Worker, custom domain `tomo.uchuu.dev`. SvelteKit/Svelte front end plus an Elysia API (Eden client) under `src/routes/api/[...slugs]/`. bun, vitest (incl. browser route specs), wrangler.
- Features seen in history: home page with socials, Last.fm "now playing" widget (currently hidden), About page timeline (`src/lib/queries/personal.ts`), photos, resume link (hidden: outdated).
- Layout and build details: `how-it-is-built`. Open work: `in-progress`. (Notes come from thread history; a read-only survey thread of the repo itself was launched on 9 Dec and should refine them.)

## How Thomas wants it handled
- Small changes: on 26 Oct 2026 he said "commit and push straight to main" for this repo (a thread saved that as a memory). My instructions say threads end in a PR and merge on green CI. Default: PR for anything non-trivial; tiny fixes he asks for directly may go straight to main. Ask Main if unsure.
- haha review is OFF here: merge on green CI alone (pr_merge). PRs so far were rebase-merged (linear main, no merge commits).
- Branches stay on GitHub; after a merge clean up the worktree and pull main in the miina checkout.
- Autonomous work is paused: start nothing unasked.
- Last.fm is paid-only now and Thomas is moving to ListenBrainz himself (see `in-progress`).

## Past threads (all completed)
Autonomous (Dec 2026): CI running check/build (PR #13, merged), deps to devDependencies, README typo fix, unpin @types/node to ^24 (PR #23, closes #16). Manual: Last.fm error-handling fix (Eden returns `{data:null,error}` rather than throwing; fixed in `lib/queries/last-fm.ts` and `personal.ts`), hide Last.fm widget (PR #20), Worker Previews switch (pushed to main fd3ded3), Tests workflow fix (Node 24 + stubbed `Function` in server.spec.ts, a187cf5), hide resume link.
