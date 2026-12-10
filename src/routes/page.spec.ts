import { describe, it, expect, vi, beforeEach } from "vitest";
import { QueryClient } from "@tanstack/svelte-query";
import { fetchListenBrainzData } from "#lib/queries/listenbrainz.ts";
import { fetchPersonalData } from "#lib/queries/personal.ts";
import { load } from "./+page";

vi.mock("#lib/queries/listenbrainz.ts", () => ({
  fetchListenBrainzData: vi.fn().mockResolvedValue(null),
}));

vi.mock("#lib/queries/personal.ts", () => ({
  fetchPersonalData: vi.fn().mockResolvedValue({ name: "Thomas Moore", contact: {}, work: [] }),
}));

describe("+page.ts", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("prefetches the listenbrainz and personal queries", async () => {
    const queryClient = new QueryClient();
    const prefetchSpy = vi.spyOn(queryClient, "prefetchQuery");
    const fetcher = vi.fn<typeof fetch>();

    await load({
      fetch: fetcher,
      parent: async () => ({ queryClient }),
      url: new URL("https://tomo.uchuu.dev/"),
    } as any);

    expect(prefetchSpy).toHaveBeenCalledWith(
      expect.objectContaining({ queryKey: ["listenbrainz"] })
    );
    expect(prefetchSpy).toHaveBeenCalledWith(
      expect.objectContaining({ queryKey: ["personal"] })
    );
    expect(fetchListenBrainzData).toHaveBeenCalledWith("https://tomo.uchuu.dev", fetcher);
    expect(fetchPersonalData).toHaveBeenCalledWith("https://tomo.uchuu.dev", fetcher);
  });

  it("no longer prefetches Last.fm data", async () => {
    const queryClient = new QueryClient();
    const prefetchSpy = vi.spyOn(queryClient, "prefetchQuery");

    await load({
      fetch: vi.fn<typeof fetch>(),
      parent: async () => ({ queryClient }),
      url: new URL("https://tomo.uchuu.dev/"),
    } as any);

    expect(prefetchSpy).not.toHaveBeenCalledWith(
      expect.objectContaining({ queryKey: ["lastfm"] })
    );
  });
});
