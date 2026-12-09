# personal (tomouchuu/tomouchuu): overview

Thomas's GitHub profile README (`README.md`: frontend dev, Web Security, Svelte, Japan, drums, FF14) and personal site "TOMO@UCHUU Personal Site V11" (Svelte/Elysia, live at tomo.uchuu.dev, a Cloudflare Worker). Repo is under the user account `tomouchuu`, not uchuudev. Checkout on miina: `/home/thomas/Projects/personal` (T3 project "personal", id 085d0a1e-0128-49c5-a469-863eb9851def).

- Pages: `/` (avatar, Discord status via Lanyard, location, socials), `/about` (bio + work timeline). Last.fm widget and resume link are currently hidden. English/Japanese via Paraglide.
- Stack, layout, scripts, CI, deploy, conventions: `how-it-is-built`. Open issues and known cruft: `in-progress`.

## How Thomas wants it handled
- On 26 Oct 2026 he said "commit and push straight to main" for this repo (a thread saved that as a memory). My instructions say threads end in a PR and merge on green CI. Default: PR for non-trivial work; tiny fixes he asks for directly may go straight to main. Ask Main if unsure.
- haha review is OFF: merge on green CI alone (pr_merge). PRs so far were rebase-merged (linear main).
- Branches stay on GitHub; after a merge clean up the worktree and pull main in the miina checkout.
- Autonomous work is paused: start nothing unasked. Backlog nudges (spare quota) are not a request: I declined on 9 Dec because #22 is Thomas's, #14/#24 need his planning.
- Survey and other read-only jobs: I have no shell, so I launch a read-only T3 thread (workspaceStrategy root) to look things up. Don't pass `modelSelection` to the launch tool without `instanceId` (it errors).

## History (2026)
Aug: Cloudflare migration (#10), Elysia 2 beta (#11, since back on 1.4). Sep 30: dep updates, vitest 5, vite 8.3.1. Oct 26-27: resume link hidden, test fix for Node 24. Nov 30: Eden error handling, Worker Previews. Dec 2-5: CI added (#13), devDependencies (#18), README typo (#19), Last.fm errors + widget hidden (#20), research PR #21 closed, @types/node ^24 (#23, merged). Closed: #12 (Effect study).
