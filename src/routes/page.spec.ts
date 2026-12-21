import { describe, it, expect, vi, beforeEach } from "vitest";
import { QueryClient } from "@tanstack/svelte-query";
import { fetchNowPlaying } from "#lib/queries/nowplaying.ts";
import { fetchPersonalData } from "#lib/queries/personal.ts";
import { load } from "./+page";

const env = vi.hoisted(() => ({ browser: true }));

vi.mock("$app/env", () => ({
  get browser() {
    return env.browser;
  },
  dev: false,
}));

vi.mock("#lib/queries/nowplaying.ts", () => ({
  fetchNowPlaying: vi.fn().mockResolvedValue(null),
}));

vi.mock("#lib/queries/personal.ts", () => ({
  fetchPersonalData: vi.fn().mockResolvedValue({ name: "Thomas Moore", contact: {}, work: [] }),
}));

const runLoad = (queryClient: QueryClient, fetcher = vi.fn<typeof fetch>()) =>
  load({
    fetch: fetcher,
    parent: async () => ({ queryClient }),
    url: new URL("https://tomo.uchuu.dev/"),
  } as any);

describe("+page.ts", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    env.browser = true;
  });

  it("prefetches the now-playing and personal queries", async () => {
    const queryClient = new QueryClient();
    const prefetchSpy = vi.spyOn(queryClient, "prefetchQuery");
    const fetcher = vi.fn<typeof fetch>();

    await runLoad(queryClient, fetcher);

    expect(prefetchSpy).toHaveBeenCalledWith(
      expect.objectContaining({ queryKey: ["nowplaying"] })
    );
    expect(prefetchSpy).toHaveBeenCalledWith(
      expect.objectContaining({ queryKey: ["personal"] })
    );
    expect(fetchNowPlaying).toHaveBeenCalledWith("https://tomo.uchuu.dev", fetcher);
    expect(fetchPersonalData).toHaveBeenCalledWith("https://tomo.uchuu.dev", fetcher);
  });

  it("does not wait for the APIs before the page renders (#48)", async () => {
    vi.mocked(fetchNowPlaying).mockReturnValueOnce(new Promise(() => {}));
    vi.mocked(fetchPersonalData).mockReturnValueOnce(new Promise(() => {}));

    const outcome = await Promise.race([
      Promise.resolve(runLoad(new QueryClient())).then(() => "loaded"),
      new Promise((resolve) => setTimeout(() => resolve("still waiting"), 200)),
    ]);

    expect(outcome).toBe("loaded");
  });

  it("retries a failed request once, like the components (#48)", async () => {
    vi.useFakeTimers();
    try {
      vi.mocked(fetchPersonalData)
        .mockRejectedValueOnce(new Error("Could not load personal data"))
        .mockResolvedValueOnce({ name: "Thomas Moore", contact: { github: "x" }, work: [] });
      const queryClient = new QueryClient();

      await runLoad(queryClient);
      await vi.runAllTimersAsync();

      expect(fetchPersonalData).toHaveBeenCalledTimes(2);
      expect(queryClient.getQueryData(["personal"])).toMatchObject({ contact: { github: "x" } });
    } finally {
      vi.useRealTimers();
    }
  });

  it("fetches nothing on the server", async () => {
    env.browser = false;
    const queryClient = new QueryClient();
    const prefetchSpy = vi.spyOn(queryClient, "prefetchQuery");

    await runLoad(queryClient);

    expect(prefetchSpy).not.toHaveBeenCalled();
    expect(fetchNowPlaying).not.toHaveBeenCalled();
    expect(fetchPersonalData).not.toHaveBeenCalled();
  });

  it("no longer prefetches Last.fm data", async () => {
    const queryClient = new QueryClient();
    const prefetchSpy = vi.spyOn(queryClient, "prefetchQuery");

    await runLoad(queryClient);

    expect(prefetchSpy).not.toHaveBeenCalledWith(
      expect.objectContaining({ queryKey: ["lastfm"] })
    );
  });
});
