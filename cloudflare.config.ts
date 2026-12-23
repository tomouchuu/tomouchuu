// Worker configuration for the `cf` CLI and @sveltejs/adapter-cloudflare 10
// (through @cloudflare/vite-plugin 2): `vite dev`, `vite build`,
// `vite preview`, `cf deploy` and `cf previews deploy` all read it.
// The adapter sets the entrypoint and adds the ASSETS binding itself.
import { bindings, defineConfig } from "cf/config";

// `cf previews deploy` builds with `isPreview: true`. `cf deploy` refuses such a build, and
// `cf previews deploy` refuses any other.
export default defineConfig(({ isPreview }) => ({
  worker: {
    name: "tomouchuu",
    compatibilityDate: "2026-08-07",
    compatibilityFlags: ["nodejs_compat"],
    // A plain string is a production-only custom domain: Previews don't use it.
    domains: ["tomo.uchuu.dev"],
    // Both are applied on every `cf deploy`, over the dashboard toggles.
    // Production stays on tomo.uchuu.dev only (no public *.workers.dev address).
    workersDev: false,
    // Version URLs and Worker Preview URLs (<version-prefix or preview-name>-tomouchuu.<subdomain>.workers.dev) are off.
    // `cf previews deploy` still uploads a Preview, but it has no address.
    previewUrls: false,
    // Applies to production and Worker Previews alike.
    observability: { enabled: true },
    // Previews show sample busy times on /calendar and need no secrets. Production reads
    // Fastmail (CalDAV). Names only: set the values with `cf workers secrets update <NAME>`.
    // Never put values in this file.
    env: isPreview
      ? { CALENDAR_SOURCE: bindings.text("sample") }
      : {
          CALENDAR_SOURCE: bindings.text("live"),
          FASTMAIL_USERNAME: bindings.secret(),
          FASTMAIL_APP_PASSWORD: bindings.secret(),
          FASTMAIL_CALENDAR_URL: bindings.secret(),
        },
  },
}));
