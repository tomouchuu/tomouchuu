# TOMO@UCHUU Personal Site V11 - Svelte/Elysia -

Wild but I think I've wanted to try something in svelte for a while and after taking more of a look there are a few similarities with how I work in ember with the day job so I'm giving it a go!
Still using elysia for the backend cause eden is cool, comfy anime mascot and I wanna support the dev so the more things that use it the better right?

Though if I was to do a new version of this again, I'd maybe switch from elysia to just svelte and then use pnpm and go a bit more into the vite+ place because I kinda feel like that's the direction we'll go at my day job.

## Development

Install dependencies and start Vite with Bun:

```sh
bun install
bun run dev
```

The now-playing widget reads `/api/nowplaying`, which needs no API keys or
`.dev.vars`:

- **Cider first.** The Worker fetches Thomas's public Cider "link" share
  (`CIDER_LINK_URL` in `src/routes/api/[...slugs]/cider.ts`) and maps it to the
  track, artist(s), album, Apple Music links and 300×300 artwork from
  `mzstatic.com`. The id at the end of that URL is what grants access, so it
  lives in that one constant: rotate the link in Cider and update it there.
  The browser never calls Cider directly.
- **ListenBrainz fallback.** If Cider fails (network error, 3 s timeout,
  non-OK status, unexpected JSON) or reports nothing playing (paused, stopped,
  offline), the route falls back to public ListenBrainz data: playing now,
  then the last listen (`/api/listenbrainz/latest` still serves that alone).
- **Polling and caching.** Each Worker isolate requests Cider at most once
  every 5 seconds (in-memory, failures included) and ListenBrainz at most once
  every 30 seconds; `/api/nowplaying` responds with
  `Cache-Control: public, max-age=5`. The widget polls every 10 seconds and
  stops while the tab is hidden.

## Cloudflare Workers

The SvelteKit app runs on Cloudflare Workers with Static Assets, built by
`@sveltejs/adapter-cloudflare` and deployed with the
[`cf` CLI](https://developers.cloudflare.com/cf/).

```sh
bun run preview:local # build and serve the built Worker locally in workerd (vite preview)
bun run preview       # build and create a Worker Preview (cf previews deploy)
bun run deploy        # build and deploy to production (cf deploy)
bun run cf-typegen    # write binding and runtime types to .cloudflare/types
```

The Worker is configured in `cloudflare.config.ts`. `bun run build` writes the
Cloudflare Build Output to `.cloudflare/output/`. The custom domain is
production-only; observability applies to production and Previews.
The `workers.dev` route (`workersDev: false`) and Preview/Version URLs
(`previewUrls: true`) are also set there and re-applied on every `cf deploy`,
so they override the Preview URLs toggle in the Cloudflare dashboard: change
them in `cloudflare.config.ts`, not in the dashboard.

The Worker needs no secrets. If the now-playing widget only shows ListenBrainz
data, check the Worker logs for `[cider]` lines (Cider unreachable, timed out,
non-OK or unparseable). If it shows "Could not load ListenBrainz data", both
sources failed: `[listenbrainz]` lines say whether ListenBrainz was
unreachable, returned a non-OK HTTP status or sent a body the site couldn't
parse.

For automatic deployments, connect this GitHub repository in Cloudflare
Workers Builds. Use `bun run build` as the build command, `bun run deploy` as
the deploy command and `bun run preview` as the preview command. `cf` needs
Node.js 22.23+, 24.22+ or 26.12+ (the Workers Builds image ships 24.22.1).
Cloudflare Web Analytics can be enabled from the domain dashboard without a
client SDK.
