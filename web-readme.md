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

The now-playing widget reads public ListenBrainz data
(`/api/listenbrainz/latest`), so no API keys or `.dev.vars` are needed.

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

The Worker needs no secrets. If the ListenBrainz widget shows "Could not load
ListenBrainz data", check the Worker logs for `[listenbrainz]` lines: they say
whether ListenBrainz was unreachable, returned a non-OK HTTP status or sent a
body the site couldn't parse. Responses are cached for 30 seconds.

For automatic deployments, connect this GitHub repository in Cloudflare
Workers Builds. Use `bun run build` as the build command, `bun run deploy` as
the deploy command and `bun run preview` as the preview command. `cf` needs
Node.js 22.23+, 24.22+ or 26.12+ (the Workers Builds image ships 24.22.1).
Cloudflare Web Analytics can be enabled from the domain dashboard without a
client SDK.
