// Worker configuration read by @sveltejs/adapter-cloudflare 10 (through
// @cloudflare/vite-plugin 2) during `vite dev`, `vite build` and `vite preview`.
// It mirrors `wrangler.jsonc`; keep the two in sync until the move to the `cf` CLI.
// The adapter sets the entrypoint and adds the ASSETS binding itself.
import { defineConfig } from "@cloudflare/config/public";

export default defineConfig({
  worker: {
    name: "tomouchuu",
    compatibilityDate: "2026-08-07",
    compatibilityFlags: ["nodejs_compat"],
    // A plain string is a production-only custom domain, like `custom_domain: true`.
    domains: ["tomo.uchuu.dev"],
    // Applies to production and Worker Previews alike.
    observability: { enabled: true },
  },
});
