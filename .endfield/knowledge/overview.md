# personal (tomouchuu/tomouchuu): overview

Thomas's GitHub profile README (`README.md`: frontend dev, Web Security, Svelte, Japan, drums, FF14) and personal site "TOMO@UCHUU Personal Site V11" (Svelte/Elysia, live at tomo.uchuu.dev, a Cloudflare Worker). Repo is under the user account `tomouchuu`, not uchuudev. Checkout on miina: `/home/thomas/Projects/personal` (T3 project "personal", id 085d0a1e-0128-49c5-a469-863eb9851def).

- Pages: `/` (avatar, Discord status via Lanyard, location, ListenBrainz now-playing widget, socials), `/about` (bio + work timeline). The resume link is hidden (outdated). English/Japanese via Paraglide. Now-playing moved from Last.fm (went Pro-only) to ListenBrainz in PR #26; Thomas's Cider scrobbles to ListenBrainz natively.
- Stack, layout, scripts, CI, deploy, conventions: `how-it-is-built`. Open issues and known cruft: `in-progress`.

## How Thomas wants it handled
- On 26 Oct 2026 he said "commit and push straight to main" for this repo (a thread saved that as a memory). My instructions say threads end in a PR and merge on green CI. Default: PR for non-trivial work; tiny fixes he asks for directly may go straight to main. Ask Main if unsure.
- haha review is OFF: merge on green CI alone (pr_merge) for bug fixes. Improvement/feature PRs wait for his review (he said so for #25 and #26: "happy to merge it" is the go). Visual changes come with screenshots. PRs so far were rebase-merged (linear main).
- Branches stay on GitHub; after a merge clean up the worktree and pull main in the miina checkout.
- **Autonomous work is NOT paused** (Thomas corrected me 9 Dec: "it's offered to you"). Backlog nudges ("spare quota") are an offer to start an issue: pick one that is clear without his input, say why, launch a worktree thread that opens a PR with `Closes tomouchuu/tomouchuu#<n>`. Skip only issues really blocked on his planning (#14, #24) and name the blocking question. I wrongly declined three nudges before this because my instructions said "paused".
- No shell, no `gh`: for looking things up (PR state, CI, deploy, cleanup) I launch a short T3 thread with workspaceStrategy root and read its report. Don't pass `modelSelection` to the launch tool. After a feature PR merges I launch one such thread to verify CI, deploy and the live site and to clean worktrees.

## History (2026)
Aug: Cloudflare migration (#10), Elysia 2 beta (#11, since back on 1.4). Sep 30: dep updates, vitest 5, vite 8.3.1. Oct 26-27: resume link hidden, test fix for Node 24. Nov 30: Eden error handling, Worker Previews. Dec 2-5: CI added (#13), devDependencies (#18), README typo (#19), Last.fm errors + widget hidden (#20), research PR #21 closed, @types/node ^24 (#23). Dec 9: Lanyard hardening (#25) and ListenBrainz now-playing replacing Last.fm (#26, closes #22), both merged. Closed: #12 (Effect study).
