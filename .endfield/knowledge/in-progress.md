# In progress / open (as of 2026-12-09)

Open PRs: none. Main is clean, CI green, checkout even with origin/main. Open issues: #14, #22, #24 (all Thomas's to start or plan; autonomous work paused).

- **#22 Last.fm → ListenBrainz** [autonomous, medium]: Thomas said (4 Dec) "will take it from here", so don't start unasked. Issue spec: ListenBrainz user `tomouchuu`, `/1/user/tomouchuu/playing-now` falling back to `/listens?count=1`, no token, User-Agent required (`Name/1.0 ( contact )`), cache ~30 s, optional Cover Art Archive art, swap Last.fm profile links, remove `LASTFM_API_KEY` from code/config/docs, tests (playing-now, last listen, empty, API error, network failure). Docs: listenbrainz.readthedocs.io, API `https://api.listenbrainz.org`. Cider supports ListenBrainz natively. The issue links `docs/now-playing-options.md`, which is dead: PR #21 was closed unmerged (file only on branch `tm/now-playing-options-research`, and wrong about Cider).
- **Last.fm widget hidden** (PR #20, merged): API returns error 33 (Pro needed). Section in `+page.svelte` and prefetch in `+page.ts` commented out; API routes, socials link, error handling stay. Restoring = uncomment + flip the test.
- **#24 Update GitHub README and website About** [small, planning]: refresh for 26/27: AI prompting, software and models used, inspirations, current projects; less FF14, more general gaming. Needs Thomas's input.
- **#14 Move busy-calendar's busy/free page here, archive busy-calendar** [large, planning]: bring CalDAV code (with Effect pilot + tests), Fastmail creds as Worker secrets, redirect `busy-calendar.uchuu.dev`, archive repo. Open questions: page path, whether Effect comes along, who links to the old URL. Plan with Thomas first. Mine when planned (busy-calendar's T3 project is "calendar").

## Small known cruft (no issue filed; mention to Thomas only if relevant)
- Resume link hidden (`cv:` commented in `personal.ts`) but `static/thomas-moore-resume.pdf` still published.
- `personal.ts`: no error handling around the Lanyard fetch / `data.discord_user`; typos "Feburary", "consistenly"; stale reed.co.uk entry ("moving to react"). web-readme typo "elsyia".
- `tsconfig.tsbuildinfo` (405 KB) is committed.
- Outdated deps: wrangler 4.145→4.172, vitest 5.0.3→5.1.2, playwright 1.63→1.65, vite pin 8.3.1 (8.4.2 out), svelte-check, minor tailwind/@types/bun bumps.
