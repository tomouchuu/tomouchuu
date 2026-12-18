# In progress / open (as of 2026-12-18, evening)

Open PRs: none yet. Main code head = `3c824e9` (PR #40, merged by me 18 Dec 18:57 UTC on Main's relay of Thomas's bug-fix rule, rebase); notes commits `[skip ci]` on top. CI/production deploy OK, 106 tests in 19 files, check 0 errors + 2 known warnings. Open issues: #14.

## Running
- **Now-playing from Cider (Thomas's ask, 18 Dec, no issue)**: "Switch from listenbrainz for the audio to https://exp-rise.cider.sh/api/v2/link/public/zohGdN0M9OCYDqrQmSscpA. Take a look at the response and do the mapping, add things like artwork and links to the relevant artist/album etc. Poll no faster than every 5 seconds, slower is fine. Maybe keep listenbrainz as a fallback if that doesn't work." Thread `mcp:126de0e9-141d-47eb-a24e-189c1aaf4d50` (worktree, swarm line): reads the real response, adds a server route that fetches the Cider link (Worker-side, ≤1 upstream request per 5 s via cache, ~3 s timeout), maps track/artist/album/artwork/Apple Music links/playing state, client polls every ≥5 s (10 s planned), falls back to ListenBrainz (playing-now then last listen) when Cider fails or nothing is playing, widget UI with artwork and links, tests with trimmed fixtures, docs in `web-readme.md`; the Cider link URL (a public share link; the id gives access) lives in one constant so Thomas can rotate it. PR `Refs (no issue)`, NOT merged by the thread. It's the FIRST visual PR under the artifacts rule: the thread uses `export GH_TOKEN=$(endfield-gh-token tomouchuu/tomouchuu)` to upload screenshots as a PR artifact; if that or the artifact PUT fails it stops that step and says so at the top of its report: then tell Main (never use Thomas's own gh login, never commit screenshots). When it reports: tell Thomas (my answer + Main) with the preview URL, wait for "merge it", then pr_merge (rebase), verification thread (CI, production deploy, live site shows Cider data / fallback, the upstream isn't polled more than every 5 s, console errors), cleanup, update notes (tests count, `how-it-is-built` Layout/API section: Cider primary + ListenBrainz fallback).
- The widget currently lives in `src/lib/components/homepage/listenbrainz/` and the route in `src/routes/api/[...slugs]/listenbrainz.ts`; a rename/new component is up to the thread.

## Open / waiting
- **#14 Move busy-calendar's busy/free page here, archive busy-calendar** [large, planning]: open questions: page path, whether Effect comes along, who links to the old URL. Mine when he plans it. Move busy-calendar's `ci.yml` job (`check-and-build`) to `blacksmith-2vcpu-ubuntu-2404` when it starts (see `overview`).
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in the Cloudflare dashboard (prod + Previews base-config): tidying only, Thomas's.
- Japanese About text is my draft; Thomas said "looks fine". A native read by someone else is optional.
- Preview URLs now work on PRs after #35's explicit `previewUrls: true`.

## Facts
- Tests: 106 in 19 files; `bun run check` 0 errors + 2 known warnings. Old local branches (about 13 `tm/*`/`autonomous/*`) linger locally and on origin; harmless, delete on request.
- About bio lives in Paraglide `messages/en.json`/`ja.json` (three paragraphs stored in pieces around links/italics: inspirations, FF14, drums); locale by `PARAGLIDE_LOCALE` cookie, not `/ja` or Accept-Language; `/about` is prerendered English HTML that switches language after hydration. `LocaleWatcher` (`src/lib/components/locale-watcher`, in the root layout beside `ThemeWatcher`) sets `document.documentElement.lang` client-side (#40); a real server-side lang would need per-locale prerendered pages (out of scope). `src/app.css` has `@source not "../.endfield"` and `"../*.md"` so notes commits no longer change the CSS hash (#37). `theme-color` meta follows the resolved theme (#34).
- PR #38 shipped without its `docs/screenshots/about-*.png` (Thomas asked); older screenshots on main (`theme-*`, `kit3-*`, `listenbrainz-*`) stay unless he asks. PR screenshots go in PR artifacts (see `overview`).

## Possible small follow-ups (only if Thomas wants; none filed)
- On the home page with the `ja` cookie, the job title and "Currently in <location>" stay English (needs new Japanese copy: his call; file an issue first if he wants it).
- Toggle icon shows System until hydration for visitors with a saved Light/Dark.
- Vite pin 8.3.1 (no recorded reason; 8.4.x exists): separate decision.
- `.gitignore:7` still lists `.wrangler` (harmless).

## Small known cruft (mention only if relevant)
- Resume link hidden (`cv:` commented in `personal.ts`) but `static/thomas-moore-resume.pdf` still published.
- `tsconfig.tsbuildinfo` (405 KB) is committed.
- Twitter link/icon is the old twitter.com bird; Apple Music link uses the old itunes.apple.com profile format; footer `uchuu.dev` 308s to www.uchuu.dev (all noted, none requested).
