# In progress / open (as of 2026-12-09; verify with gh before relying on it)

- **#22 switch now-playing from Last.fm to ListenBrainz**: Thomas said (4 Dec) "Close this PR, Issue 22, will take it from here". Research PR #21 was closed unmerged; branch `tm/now-playing-options-research` has `docs/now-playing-options.md`, which is WRONG about Cider (Cider supports ListenBrainz natively, no plugin needed). ListenBrainz docs: listenbrainz.readthedocs.io; API `https://api.listenbrainz.org`; `GET /1/user/{user}/playing-now` and `/listens?count=1`, reads need no token, User-Agent `Name/1.0 ( contact )`. Don't start the work: Thomas is driving it.
- **Last.fm widget hidden** (PR #20): the Last.fm API went Pro-only. Home page section and `+page.ts` prefetch are commented out; API routes, socials link and the error-handling fix remain; test asserts no Last.fm fetch. To restore: uncomment both blocks and flip the test.
- **#24 update GitHub README and website About**: open, not started.
- **#14 move busy-calendar's busy/free page here, archive busy-calendar**: large; waits on Thomas's planning. Mine when he plans it (no other Bot for busy-calendar; its T3 project is "calendar").
- **#16 unpin @types/node**: PR #23 opened by an autonomous thread (check it merged; if open and CI green, merge).
- Worker Previews switch: dashboard steps may still be pending with Thomas (see `how-it-is-built`).
- First survey thread (read-only) launched 9 Dec: mcp:67e8c459-bbbd-4340-a018-a2cb860855a2. When it reports, fold its facts into these notes.
