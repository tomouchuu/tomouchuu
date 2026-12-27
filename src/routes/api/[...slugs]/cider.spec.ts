import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CIDER_LINK_URL, clearCiderCache, fetchCider, getCiderNowPlaying, parseCider } from "./cider";
import { ciderPausedBody, ciderPlayingBody } from "./fixtures/cider";

const jsonResponse = (body: unknown, init?: ResponseInit) =>
  new Response(JSON.stringify(body), { headers: { "content-type": "application/json" }, ...init });

describe("parseCider", () => {
  it("maps a playing track with artwork and Apple Music links", () => {
    expect(parseCider(ciderPlayingBody)).toEqual({
      source: "cider",
      nowPlaying: true,
      track: {
        name: "On Video",
        url: "https://music.apple.com/jp/album/on-video/6809563378?i=6809563688&l=en-US",
      },
      artists: [
        {
          name: "Phoebe Bridgers",
          url: "https://music.apple.com/jp/artist/phoebe-bridgers/697833299?l=en-US",
        },
      ],
      album: {
        name: "Primetime (Original Soundtrack)",
        url: "https://music.apple.com/jp/album/primetime-original-soundtrack/6809563378?l=en-US",
      },
      artworkUrl: "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/61/15/cd/cover.jpg/300x300bb.jpg",
      progress: { positionMs: 4604, durationMs: 211774, at: 1797629196408 },
    });
  });

  it("returns null when paused, stopped or offline", () => {
    expect(parseCider(ciderPausedBody)).toBeNull();
    expect(parseCider({ ...ciderPlayingBody, track: null })).toBeNull();
    expect(parseCider({ status: "offline" })).toBeNull();
  });

  it("drops links and artwork that are not on the expected hosts", () => {
    const result = parseCider({
      ...ciderPlayingBody,
      track: {
        ...ciderPlayingBody.track,
        artists: [{ name: "Someone", url: "javascript:alert(1)" }],
        album: { title: "Album", url: "https://evil.example/album" },
        artwork: { template: "http://is1-ssl.mzstatic.com/{w}x{h}.jpg", url: "https://evil.example/a.jpg" },
        urls: {},
      },
    });

    expect(result).toMatchObject({
      track: { name: "On Video", url: undefined },
      artists: [{ name: "Someone", url: undefined }],
      album: { name: "Album", url: undefined },
      artworkUrl: undefined,
    });
  });

  it("falls back to the artwork url and the artist string", () => {
    const result = parseCider({
      ...ciderPlayingBody,
      track: {
        ...ciderPlayingBody.track,
        artists: [],
        artwork: { url: ciderPlayingBody.track.artwork.url },
      },
    });

    expect(result?.artists).toEqual([{ name: "Phoebe Bridgers" }]);
    expect(result?.artworkUrl).toBe(ciderPlayingBody.track.artwork.url);
  });
});

describe("fetchCider", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(() => {});
    clearCiderCache();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("requests the Cider link with a timeout", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(ciderPlayingBody));

    await expect(fetchCider()).resolves.toMatchObject({ source: "cider", track: { name: "On Video" } });
    expect(fetchMock).toHaveBeenCalledWith(
      CIDER_LINK_URL,
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
  });

  it.each([
    ["a network error", () => fetchMock.mockRejectedValueOnce(new TypeError("fetch failed"))],
    ["a timeout", () => fetchMock.mockRejectedValueOnce(new DOMException("timed out", "TimeoutError"))],
    ["a non-OK response", () => fetchMock.mockResolvedValueOnce(new Response("nope", { status: 503 }))],
    ["a non-JSON body", () => fetchMock.mockResolvedValueOnce(new Response("<html>"))],
    ["an unexpected body", () => fetchMock.mockResolvedValueOnce(jsonResponse(["not", "an", "object"]))],
  ])("returns null and logs on %s", async (_, arrange) => {
    arrange();

    await expect(fetchCider()).resolves.toBeNull();
    expect(console.error).toHaveBeenCalled();
  });

  it("requests Cider at most once per 5 seconds", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(1_000_000);
    fetchMock.mockImplementation(async () => jsonResponse(ciderPlayingBody));

    await getCiderNowPlaying();
    await Promise.all([getCiderNowPlaying(), getCiderNowPlaying()]);
    vi.setSystemTime(1_004_999);
    await getCiderNowPlaying();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    vi.setSystemTime(1_005_000);
    await getCiderNowPlaying();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("doesn't wait for another request's unfinished lookup", async () => {
    fetchMock.mockReturnValueOnce(new Promise(() => {})); // cancelled with its visitor: never settles
    fetchMock.mockResolvedValueOnce(jsonResponse(ciderPlayingBody));

    void getCiderNowPlaying();
    await expect(getCiderNowPlaying()).resolves.toMatchObject({ track: { name: "On Video" } });
  });

  it("caches failures for the same window", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));

    await expect(getCiderNowPlaying()).resolves.toBeNull();
    await expect(getCiderNowPlaying()).resolves.toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
