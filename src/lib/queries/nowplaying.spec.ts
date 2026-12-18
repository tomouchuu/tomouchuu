import { beforeEach, describe, expect, it, vi } from "vitest";
import { fetchNowPlaying } from "./nowplaying";

const nowPlayingGet = vi.fn();

vi.mock("#lib/queries/index.ts", () => ({
  getApp: vi.fn(() => ({ api: { nowplaying: { get: nowPlayingGet } } })),
}));

describe("fetchNowPlaying", () => {
  beforeEach(() => {
    nowPlayingGet.mockReset();
  });

  it("returns the current track", async () => {
    const track = {
      source: "cider",
      nowPlaying: true,
      track: { name: "On Video" },
      artists: [{ name: "Phoebe Bridgers" }],
    };
    nowPlayingGet.mockResolvedValue({ data: track, error: null });

    await expect(fetchNowPlaying()).resolves.toEqual(track);
  });

  it("returns null when there are no listens", async () => {
    nowPlayingGet.mockResolvedValue({ data: null, error: { status: 404, value: { error: "No listens found" } } });

    await expect(fetchNowPlaying()).resolves.toBeNull();
  });

  it("throws on any other API error", async () => {
    nowPlayingGet.mockResolvedValue({ data: null, error: { status: 502, value: { error: "Could not reach ListenBrainz" } } });

    await expect(fetchNowPlaying()).rejects.toThrow("Could not load now-playing data");
  });
});
