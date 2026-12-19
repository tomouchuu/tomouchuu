# In progress / open (as of 2026-12-19)

PR #44 (Pastel idol stage redesign, Thomas's chosen design, with his three fixes) merged by me on Thomas's "Good! You can throw the other designs away and look to merge this": rebase-merged as b1ccb96, 2 checks passed (CI + Workers Builds on the head 13c99fd, green; main had moved only by notes commits). Open issues: #14. Open PRs: none. The two rejected Fable designs (uncommitted local work in worktrees `tm-91c574ea…` and `tm-d81b5910…`) were discarded by Thomas's decision (worktrees removed, branches `tm/design-terminal-fable` and `tm/design-editorial-fable` deleted; no remote copies). PRs #42 and #43 were closed earlier (their remote branches stay).

## Running
- Verification thread `mcp:1727da86-6139-42d3-83d0-e67b91ec9c29` for #44: CI + production Workers Builds on main; live `/`, `/about`, `/api/personal`, `/api/nowplaying`; Playwright (one context at a time): pastel design present, `theme-color` `#dff0ff`/`#120e2b`, no console errors, `/` scroll fit at 1440x900 and 390x844, Home → About shows the timeline instantly (also with `/api/personal` blocked), `lang` en/ja; two screenshots of `/` (light/dark, paths reported, not uploaded); removes the #44 worktree `tm-0e89ab0e-4a7621e44a5956a2` + local branch `tm/design-pastel-fable`; pulls main; check/test (expects 133 tests). Reports DEPLOY OK/FAILED. If fine: update notes only (tell Thomas in a line): `how-it-is-built` (Pastel design: tokens in `src/app.css`, `components/stage-backdrop`, `components/sparkle`, `@fontsource/m-plus-rounded-1c` dependency, theme-color `#dff0ff`/`#120e2b` (light/dark) in `src/app.html` + `src/lib/theme/theme.ts`, About loader `src/routes/about/+page.ts` preloads the cached `personal` data (cold visits still fetch), avatar view-transition on the ring wrapper in `+page.svelte`/`about/+page.svelte`, `short:` variant for ≤800px-high screens, home uses `min-h-dvh` with no bottom padding; tests 133), `overview` (history Dec 19 #44; pages line: pastel idol-stage look), and drop the "AWAITING THOMAS" and "ASK THOMAS" sections from this note.
- If it failed: tell Thomas + Main at once, fix or revert (rebase-merged commits: revert PR).

## Not yet verified
- **The Cider PLAYING path live** (artwork from mzstatic.com, Apple Music links on title/artist/album): never exercised against the real service because Cider reported paused every time it was checked (the playing branch is covered by a fixture only). Thomas can confirm by playing something and looking at tomo.uchuu.dev; if the mapping is off, fix in `cider.ts` (`parseCider`). Ask once, lightly, if it comes up.

## Open / waiting
- **#14 Move busy-calendar's busy/free page here, archive busy-calendar** [large, planning]: open questions: page path, whether Effect comes along, who links to the old URL. Mine when he plans it. Move busy-calendar's `ci.yml` job (`check-and-build`) to `blacksmith-2vcpu-ubuntu-2404` when it starts (see `overview`).
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in the Cloudflare dashboard (prod + Previews base-config): tidying only, Thomas's.
- Japanese About text is my draft; Thomas said "looks fine". A native read by someone else is optional.
- Cider share link: if Thomas rotates it in Cider, update `CIDER_LINK_URL` in `src/routes/api/[...slugs]/cider.ts` (one constant).

## Facts
- Tests: 128 on main before #44, 133 after, in 23 files; `bun run check` 0 errors + 2 known warnings. Old local branches (about 13 `tm/*`/`autonomous/*`) linger locally and on origin; harmless, delete on request. A stale gitignored `.svelte-kit/.svelte-check` cache reappears after renames: delete it if `check` reports errors about removed components.
- About bio lives in Paraglide `messages/en.json`/`ja.json` (three paragraphs stored in pieces around links/italics: inspirations, FF14, drums); locale by `PARAGLIDE_LOCALE` cookie, not `/ja` or Accept-Language; `/about` is prerendered English HTML that switches language after hydration. `LocaleWatcher` sets `document.documentElement.lang` client-side (#40). `src/app.css` has `@source not "../.endfield"` and `"../*.md"` so notes commits no longer change the CSS hash (#37).
- PR screenshots go in PR artifacts, uploaded via `endfield-gh-token` (see `overview`; worked for #41, #42, #44). Older screenshots on main (`theme-*`, `kit3-*`, `listenbrainz-*`) stay unless Thomas asks.
- Freeze (Main, 19 Dec): miina was overloaded; keep to ONE heavy thread at a time while it recovers.

## Possible small follow-ups (only if Thomas wants; none filed)
- Show "Paused: …" from Cider instead of falling back to ListenBrainz when paused (small change in `parseCider`).
- On the home page with the `ja` cookie, the job title and "Currently in <location>" stay English (needs new Japanese copy: his call).
- A very long track title on a phone could push the home page a few pixels past the window (the phone fit is exact; a two-line title fits).
- Vite pin 8.3.1 (no recorded reason; 8.4.x exists): separate decision.
- `.gitignore:7` still lists `.wrangler` (harmless).

## Small known cruft (mention only if relevant)
- Resume link hidden (`cv:` commented in `personal.ts`) but `static/thomas-moore-resume.pdf` still published.
- `tsconfig.tsbuildinfo` (405 KB) is committed.
- Twitter link/icon is the old twitter.com bird; Apple Music link uses the old itunes.apple.com profile format; footer `uchuu.dev` 308s to www.uchuu.dev (all noted, none requested).
