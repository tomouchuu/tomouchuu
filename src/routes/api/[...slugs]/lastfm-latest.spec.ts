import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { app } from "$lib/server/api";
import { fetchLastfmData } from "$lib/queries/last-fm";

const TEST_KEY = "0123456789abcdef0123456789abcdef";

vi.mock("$env/dynamic/private", () => ({
  env: { LASTFM_API_KEY: "0123456789abcdef0123456789abcdef" },
}));

const lastFmResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

const recentTrack = (overrides: Record<string, unknown> = {}) => ({
  name: "Latest Track",
  artist: { mbid: "", "#text": "Latest Artist" },
  album: { mbid: "", "#text": "Latest Album" },
  url: "https://www.last.fm/music/Latest+Artist/_/Latest+Track",
  ...overrides,
});

const getLatest = () => app.handle(new Request("http://localhost/api/lastfm/latest"));

describe("GET /api/lastfm/latest", () => {
  const fetchMock = vi.fn<typeof fetch>();
  let consoleError: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    fetchMock.mockReset();
    consoleError.mockRestore();
    vi.unstubAllGlobals();
  });

  const loggedText = () => JSON.stringify(consoleError.mock.calls);

  it("returns the first track when Last.fm sends an array", async () => {
    fetchMock.mockResolvedValueOnce(
      lastFmResponse({
        recenttracks: {
          track: [recentTrack(), recentTrack({ name: "Older Track" })],
          "@attr": { user: "TminatorT", total: "100" },
        },
      }),
    );

    const response = await getLatest();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      artist: "Latest Artist",
      album: "Latest Album",
      track: "Latest Track",
    });
    const calledUrl = new URL(String(fetchMock.mock.calls[0][0]));
    expect(calledUrl.searchParams.get("method")).toBe("user.getRecentTracks");
  });

  it("returns the track when Last.fm sends a single object instead of an array", async () => {
    fetchMock.mockResolvedValueOnce(
      lastFmResponse({ recenttracks: { track: recentTrack() } }),
    );

    const response = await getLatest();

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ track: "Latest Track" });
  });

  it("marks the now-playing track as live", async () => {
    fetchMock.mockResolvedValueOnce(
      lastFmResponse({
        recenttracks: {
          track: [
            recentTrack({ "@attr": { nowplaying: "true" } }),
            recentTrack({ name: "Older Track" }),
          ],
        },
      }),
    );

    const response = await getLatest();

    expect(await response.json()).toEqual({
      artist: "Latest Artist",
      album: "Latest Album",
      track: "Latest Track",
      isLive: true,
    });
  });

  it("returns 404 when there are no recent tracks", async () => {
    fetchMock.mockResolvedValueOnce(lastFmResponse({ recenttracks: { track: [] } }));

    const response = await getLatest();

    expect(response.status).toBe(404);
    expect(await response.json()).toMatchObject({ error: "No recent tracks found" });
  });

  it.each([
    [10, "Invalid API key - You must be granted a valid key by last.fm", 403],
    [29, "Rate Limit Exceded - Your IP has made too many requests in a short period", 200],
    [33, "Pro Required - The owner of this API key must have an active Pro subscription to call this method", 403],
  ])(
    "returns a clean 502 and logs Last.fm error %i without the key",
    async (code, message, httpStatus) => {
      fetchMock.mockResolvedValueOnce(lastFmResponse({ error: code, message }, httpStatus));

      const response = await getLatest();
      const body = await response.json();

      expect(response.status).toBe(502);
      expect(body).toEqual({ error: `Last.fm error ${code}: ${message}`, lastFmCode: code });
      expect(JSON.stringify(body)).not.toContain(TEST_KEY);
      expect(loggedText()).toContain(String(code));
      expect(loggedText()).toContain(message);
      expect(loggedText()).not.toContain(TEST_KEY);
    },
  );

  it("returns 502 when the body has no recenttracks", async () => {
    fetchMock.mockResolvedValueOnce(lastFmResponse({ something: "else" }));

    const response = await getLatest();

    expect(response.status).toBe(502);
    expect(await response.json()).toMatchObject({ error: "Unexpected response from Last.fm" });
  });

  it("returns 502 on a network failure without logging the key", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("fetch failed"));

    const response = await getLatest();

    expect(response.status).toBe(502);
    expect(await response.json()).toMatchObject({ error: "Could not reach Last.fm" });
    expect(loggedText()).toContain("fetch failed");
    expect(loggedText()).not.toContain(TEST_KEY);
  });

  it("makes the client query reject so the widget shows its error message", async () => {
    fetchMock.mockResolvedValueOnce(
      lastFmResponse({ error: 10, message: "Invalid API key" }, 403),
    );

    const viaApp = ((input: RequestInfo | URL, init?: RequestInit) =>
      app.handle(new Request(input, init))) as typeof fetch;

    await expect(fetchLastfmData("http://localhost", viaApp)).rejects.toThrow(
      "No initial data",
    );
    // Only the latest call went out; album/artist/track were never requested.
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
