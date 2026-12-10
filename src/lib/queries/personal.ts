import { getApp } from "#lib/queries/index.ts";

export type WorkItem = {
  company: string;
  date: string;
  description: string;
  title: string;
  url: string;
};

export type PersonalData = {
  name: string;
  // Derived from Lanyard (Discord presence); absent when Lanyard is unavailable.
  image?: string;
  status?: "online" | "idle" | "dnd" | "offline";
  location?: string;
  contact: Record<string, string>;
  work: WorkItem[];
};

export async function fetchPersonalData(
  baseUrl?: string,
  fetcher?: typeof globalThis.fetch,
): Promise<PersonalData> {
  const app = getApp(baseUrl, fetcher);
  const resp = await app.api.personal.get();

  // Eden resolves with `{ data: null, error }` on HTTP errors instead of throwing.
  if (resp.error || !resp.data) {
    throw new Error("Could not load personal data");
  }

  return resp.data as PersonalData;
}
