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

The SvelteKit app is configured for Cloudflare Workers with Static Assets.

```sh
bun run preview:local # build and run the Worker locally with wrangler dev
bun run preview       # build and create a Worker Preview (npx wrangler preview)
bun run deploy        # build and deploy to production
```

Production settings live at the top level of `wrangler.jsonc`. Worker Preview
settings live in its `previews` block, because Previews don't inherit
production settings. Keep the production custom domain route out of
`previews`.

The Worker needs no secrets. If the ListenBrainz widget shows "Could not load
ListenBrainz data", check the Worker logs for `[listenbrainz]` lines: they say
whether ListenBrainz was unreachable, returned a non-OK HTTP status or sent a
body the site couldn't parse. Responses are cached for 30 seconds.

For automatic deployments, connect this GitHub repository in Cloudflare
Workers Builds. Use `bun run build` as the build command, `bun run deploy` as
the deploy command and `npx wrangler preview` as the preview command.
Cloudflare Web Analytics can be enabled from the domain dashboard without a
client SDK.
