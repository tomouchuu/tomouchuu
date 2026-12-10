import { beforeEach, describe, expect, it, vi } from "vitest";
import { fetchListenBrainzData } from "./listenbrainz";

const latestGet = vi.fn();

vi.mock("#lib/queries/index.ts", () => ({
  getApp: vi.fn(() => ({ api: { listenbrainz: { latest: { get: latestGet } } } })),
}));

describe("fetchListenBrainzData", () => {
  beforeEach(() => {
    latestGet.mockReset();
  });

  it("returns the latest track", async () => {
    const track = { track: "Idol", artist: "YOASOBI", nowPlaying: true };
    latestGet.mockResolvedValue({ data: track, error: null });

    await expect(fetchListenBrainzData()).resolves.toEqual(track);
  });

  it("returns null when there are no listens", async () => {
    latestGet.mockResolvedValue({ data: null, error: { status: 404, value: { error: "No listens found" } } });

    await expect(fetchListenBrainzData()).resolves.toBeNull();
  });

  it("throws on any other API error", async () => {
    latestGet.mockResolvedValue({ data: null, error: { status: 502, value: { error: "Could not reach ListenBrainz" } } });

    await expect(fetchListenBrainzData()).rejects.toThrow("Could not load ListenBrainz data");
  });
});
