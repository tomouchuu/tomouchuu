// Worker configuration for the `cf` CLI and @sveltejs/adapter-cloudflare 10
// (through @cloudflare/vite-plugin 2): `vite dev`, `vite build`,
// `vite preview`, `cf deploy` and `cf previews deploy` all read it.
// The adapter sets the entrypoint and adds the ASSETS binding itself.
import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "tomouchuu",
    compatibilityDate: "2026-08-07",
    compatibilityFlags: ["nodejs_compat"],
    // A plain string is a production-only custom domain: Previews don't use it.
    domains: ["tomo.uchuu.dev"],
    // Applies to production and Worker Previews alike.
    observability: { enabled: true },
  },
});
