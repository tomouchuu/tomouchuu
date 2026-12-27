import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clearListenBrainzCache, listenbrainz, parseListen } from "./listenbrainz";

const PLAYING_NOW_URL = "https://api.listenbrainz.org/1/user/tomouchuu/playing-now";
const LISTENS_URL = "https://api.listenbrainz.org/1/user/tomouchuu/listens?count=1";

const jsonResponse = (body: unknown, init?: ResponseInit) =>
  new Response(JSON.stringify(body), {
    headers: { "content-type": "application/json" },
    ...init,
  });

const playingNowBody = {
  payload: {
    count: 1,
    playing_now: true,
    user_id: "tomouchuu",
    listens: [
      {
        playing_now: true,
        track_metadata: {
          artist_name: "YOASOBI",
          track_name: "Idol",
          release_name: "THE BOOK 3",
          additional_info: {
            recording_mbid: "rec-1",
            release_mbid: "rel-1",
            artist_mbids: ["art-1"],
          },
        },
      },
    ],
  },
};

const emptyPlayingNowBody = {
  payload: { count: 0, playing_now: true, user_id: "tomouchuu", listens: [] },
};

const listensBody = {
  payload: {
    count: 1,
    user_id: "tomouchuu",
    latest_listen_ts: 1765300000,
    listens: [
      {
        listened_at: 1765300000,
        track_metadata: {
          artist_name: "Kenshi Yonezu",
          track_name: "Lemon",
          release_name: "STRAY SHEEP",
          additional_info: {},
          mbid_mapping: {
            recording_mbid: "rec-2",
            release_mbid: "rel-2",
            artist_mbids: ["art-2"],
            caa_id: 12345,
            caa_release_mbid: "caa-rel-2",
          },
        },
      },
    ],
  },
};

const emptyListensBody = {
  payload: { count: 0, user_id: "tomouchuu", latest_listen_ts: 0, listens: [] },
};

const getLatest = () => listenbrainz.handle(new Request("http://localhost/listenbrainz/latest"));

describe("/listenbrainz/latest", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(() => {});
    clearListenBrainzCache();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("returns the track playing now", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(playingNowBody));

    const response = await getLatest();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      track: "Idol",
      artist: "YOASOBI",
      release: "THE BOOK 3",
      nowPlaying: true,
      trackUrl: "https://musicbrainz.org/recording/rec-1",
      artistUrl: "https://musicbrainz.org/artist/art-1",
      releaseUrl: "https://musicbrainz.org/release/rel-1",
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(PLAYING_NOW_URL, {
      headers: { "User-Agent": "tomouchuu-site/1.0 ( https://tomo.uchuu.dev )" },
      signal: expect.any(AbortSignal), // the timeout
    });
  });

  it("falls back to the last listen when nothing is playing", async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(emptyPlayingNowBody))
      .mockResolvedValueOnce(jsonResponse(listensBody));

    const response = await getLatest();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      track: "Lemon",
      artist: "Kenshi Yonezu",
      release: "STRAY SHEEP",
      nowPlaying: false,
      listenedAt: 1765300000,
      coverArtUrl: "https://coverartarchive.org/release/caa-rel-2/12345-250.jpg",
      trackUrl: "https://musicbrainz.org/recording/rec-2",
      artistUrl: "https://musicbrainz.org/artist/art-2",
      releaseUrl: "https://musicbrainz.org/release/rel-2",
    });
    expect(fetchMock).toHaveBeenNthCalledWith(2, LISTENS_URL, expect.anything());
  });

  it("returns 404 when there are no listens", async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(emptyPlayingNowBody))
      .mockResolvedValueOnce(jsonResponse(emptyListensBody));

    const response = await getLatest();

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: "No listens found" });
  });

  it("returns 502 when ListenBrainz responds with an error status", async () => {
    fetchMock.mockImplementation(async () => jsonResponse({ code: 503, error: "down" }, { status: 503 }));

    const response = await getLatest();

    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: "ListenBrainz returned HTTP 503" });
  });

  it("returns 502 when ListenBrainz can't be reached", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));

    const response = await getLatest();

    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: "Could not reach ListenBrainz" });
  });

  it("returns 502 when ListenBrainz sends invalid JSON", async () => {
    fetchMock.mockImplementation(async () => new Response("<html>oops</html>"));

    const response = await getLatest();

    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: "Unexpected response from ListenBrainz" });
  });

  it("still shows the last listen when playing-now fails", async () => {
    fetchMock
      .mockRejectedValueOnce(new TypeError("fetch failed"))
      .mockResolvedValueOnce(jsonResponse(listensBody));

    const response = await getLatest();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(expect.objectContaining({ track: "Lemon", nowPlaying: false }));
  });

  it("caches a successful response for 30 seconds", async () => {
    vi.useFakeTimers();
    try {
      fetchMock.mockImplementation(async () => jsonResponse(playingNowBody));

      const first = await getLatest();
      const second = await getLatest();

      expect(first.headers.get("cache-control")).toBe("public, max-age=30");
      expect(await second.json()).toEqual(expect.objectContaining({ track: "Idol" }));
      expect(fetchMock).toHaveBeenCalledTimes(1);

      vi.advanceTimersByTime(30_001);
      await getLatest();

      expect(fetchMock).toHaveBeenCalledTimes(2);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("parseListen", () => {
  it("returns null for a listen without a track or artist name", () => {
    expect(parseListen({ listens: [{ track_metadata: { track_name: "Untitled" } }] })).toBeNull();
    expect(parseListen({ listens: "nope" })).toBeNull();
  });

  it("skips cover art unless the mapping has a Cover Art Archive id", () => {
    const listen = parseListen({
      listens: [
        {
          listened_at: 1,
          track_metadata: {
            artist_name: "Artist",
            track_name: "Track",
            mbid_mapping: { release_mbid: "rel" },
          },
        },
      ],
    });

    expect(listen).toEqual({
      track: "Track",
      artist: "Artist",
      nowPlaying: false,
      listenedAt: 1,
      releaseUrl: "https://musicbrainz.org/release/rel",
    });
  });
});
