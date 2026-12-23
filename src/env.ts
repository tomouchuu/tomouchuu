import { defineEnvVars } from "@sveltejs/kit/env";

/**
 * Treats a missing or blank value as unset instead of failing at startup, so a
 * Worker without the Fastmail secrets still serves every page and
 * `/api/calendar` answers with a typed "not configured" error.
 */
const optional = (value: string | undefined) => value?.trim() || undefined;

/**
 * Server-only variables, read from `$app/env/private` at runtime. Set them as
 * Worker secrets (never in this file or `cloudflare.config.ts`).
 */
export const variables = defineEnvVars({
  CALENDAR_SOURCE: {
    schema: optional,
    description: "`live` on production builds, set by `cloudflare.config.ts`. Anything else shows sample busy times.",
  },
  FASTMAIL_USERNAME: {
    schema: optional,
    description: "Fastmail login used for CalDAV (the /calendar busy/free page).",
  },
  FASTMAIL_APP_PASSWORD: {
    schema: optional,
    description: "Fastmail app password with CalDAV access (the /calendar busy/free page).",
  },
  FASTMAIL_CALENDAR_URL: {
    schema: optional,
    description: "CalDAV calendar URL to read, or `auto` (the default) for the first calendar.",
  },
});
