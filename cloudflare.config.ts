// Worker configuration for the `cf` CLI and @sveltejs/adapter-cloudflare 10
// (through @cloudflare/vite-plugin 2): `vite dev`, `vite build`,
// `vite preview`, `cf deploy` and `cf previews deploy` all read it.
// The adapter sets the entrypoint and adds the ASSETS binding itself.
import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "tomouchuu",
    compatibilityDate: "2026-08-07",
    compatibilityFlags: ["nodejs_compat"],
    // A plain string is a production-only custom domain: Previews don't use it.
    domains: ["tomo.uchuu.dev"],
    // Applied on every `cf deploy`. When unset, both default to false because `domains` is set,
    // which switched the dashboard toggles back off after each production deploy.
    // Production stays on tomo.uchuu.dev only (no public *.workers.dev address).
    workersDev: false,
    // Per-version URLs: <version-prefix>-tomouchuu.<subdomain>.workers.dev (public unless protected by Cloudflare Access).
    previewUrls: true,
    // Applies to production and Worker Previews alike.
    observability: { enabled: true },
    // Secrets the /calendar page reads (Fastmail CalDAV). Names only: set the
    // values with `cf workers secrets update <NAME>` for production and in the
    // dashboard's Previews Base for Previews. Never put values in this file.
    env: {
      FASTMAIL_USERNAME: bindings.secret(),
      FASTMAIL_APP_PASSWORD: bindings.secret(),
      FASTMAIL_CALENDAR_URL: bindings.secret(),
    },
  },
});
