import { treaty } from "@elysiajs/eden";
import { getBaseUrl } from "#lib/utils.ts";
import type { App } from "../../routes/api/[...slugs]/+server";

export const getApp = (
  baseUrl = getBaseUrl(),
  fetcher: typeof globalThis.fetch = globalThis.fetch,
) =>
  // Eden would turn any text that looks like a date into a `Date`, even a track's name.
  treaty<App>(baseUrl, { fetcher, parseDate: false });
