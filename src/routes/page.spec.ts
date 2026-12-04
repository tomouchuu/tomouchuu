import { describe, it, expect, vi, beforeEach } from "vitest";
import { load } from "./+page";
import { QueryClient } from "@tanstack/svelte-query";

vi.mock("$lib/components/homepage/last-fm/index.js", () => ({
  fetchLastfmData: vi.fn().mockResolvedValue([]),
}));

describe("+page.ts", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // The Last.fm widget is hidden, so the page no longer prefetches it.
  it("should not prefetch the lastfm query", async () => {
    const queryClient = new QueryClient();
    const prefetchSpy = vi.spyOn(queryClient, "prefetchQuery");

    await load({
      parent: async () => ({ queryClient }),
    } as any);

    expect(prefetchSpy).not.toHaveBeenCalledWith(
      expect.objectContaining({ queryKey: ["lastfm"] })
    );
    expect(prefetchSpy).toHaveBeenCalledWith(
      expect.objectContaining({ queryKey: ["personal"] })
    );
  });
});
