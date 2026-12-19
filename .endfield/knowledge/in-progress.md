# In progress / open (as of 2026-12-19, afternoon)

Nothing running. Open PRs: none. Main code head = `b1ccb96` (PR #44, Pastel idol stage redesign, merged by me on Thomas's go, 19 Dec 13:20 UTC, rebase); notes commits `[skip ci]` on top. Verified: CI success, production Workers Builds success (build ff480621), live serves the new build, `/`, `/about`, `/api/personal`, `/api/nowplaying` 200, theme-color `#dff0ff`/`#120e2b`, `/` doesn't scroll (900/900 at 1440x900, 844/844 at 390x844, light + dark), Home → About shows the 5 timeline entries instantly (also with `/api/personal` blocked), `lang` en/ja, no console errors, 133/133 tests, check 0 errors + 2 known warnings. Cleanup done: only the main worktree is left, local `tm/design-pastel-fable` deleted (remote stays), the rejected Fable designs discarded (Thomas's call), PRs #42 and #43 closed (remote branches stay), scratch in /tmp removed (`pv44` 1.4 GB, `pastel-probe`, `fable-shots`; other design folders in /tmp such as retro, tokyo, sky3, astra1, dense63, fable2-dense, start-* belong to the `start` project: not mine). Disk on miina was 84% after. Main's freeze (19 Dec) was lifted by Thomas being up; keep to ONE heavy thread at a time while miina recovers. Open issues: #14 only.

## Not yet verified
- **The Cider PLAYING path live** (artwork from mzstatic.com, Apple Music links on title/artist/album): never exercised against the real service because Cider reported paused every time it was checked (the playing branch is covered by a fixture only). Thomas can confirm by playing something and looking at tomo.uchuu.dev; if the mapping is off, fix in `cider.ts` (`parseCider`). Ask once, lightly, if it comes up.

## Open / waiting
- **#14 Move busy-calendar's busy/free page here, archive busy-calendar** [large, planning]: open questions: page path, whether Effect comes along, who links to the old URL. Mine when he plans it. Move busy-calendar's `ci.yml` job (`check-and-build`) to `blacksmith-2vcpu-ubuntu-2404` when it starts (see `overview`).
- **Delete the obsolete `LASTFM_API_KEY` Worker secrets** in the Cloudflare dashboard (prod + Previews base-config): tidying only, Thomas's.
- Japanese About text is my draft; Thomas said "looks fine". A native read by someone else is optional.
- Cider share link: if Thomas rotates it in Cider, update `CIDER_LINK_URL` in `src/routes/api/[...slugs]/cider.ts` (one constant).

## Facts
- Tests: 133 in 23 files; `bun run check` 0 errors + 2 known warnings. Old local branches (about 13 `tm/*`/`autonomous/*`) linger locally and on origin; harmless, delete on request. A stale gitignored `.svelte-kit/.svelte-check` cache reappears after renames: delete it if `check` reports errors about removed components.
- About bio lives in Paraglide `messages/en.json`/`ja.json`; locale by `PARAGLIDE_LOCALE` cookie; `/about` prerendered English HTML switching language after hydration; `LocaleWatcher` sets `lang` client-side (#40). Design tokens/components: see `how-it-is-built`.
- PR screenshots go in PR artifacts, uploaded via `endfield-gh-token` (see `overview`; worked for #41, #42, #44). Older screenshots on main (`theme-*`, `kit3-*`, `listenbrainz-*`) stay unless Thomas asks.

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
