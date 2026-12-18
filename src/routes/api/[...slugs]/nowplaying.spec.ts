import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CIDER_LINK_URL, clearCiderCache } from "./cider";
import { ciderPausedBody, ciderPlayingBody } from "./fixtures/cider";
import { clearListenBrainzCache } from "./listenbrainz";
import { nowplaying } from "./nowplaying";

const PLAYING_NOW_URL = "https://api.listenbrainz.org/1/user/tomouchuu/playing-now";
const LISTENS_URL = "https://api.listenbrainz.org/1/user/tomouchuu/listens?count=1";

const jsonResponse = (body: unknown, init?: ResponseInit) =>
  new Response(JSON.stringify(body), { headers: { "content-type": "application/json" }, ...init });

const emptyPlayingNowBody = { payload: { count: 0, playing_now: true, listens: [] } };
const emptyListensBody = { payload: { count: 0, listens: [] } };
const listensBody = {
  payload: {
    count: 1,
    listens: [
      {
        listened_at: 1765300000,
        track_metadata: {
          artist_name: "Kenshi Yonezu",
          track_name: "Lemon",
          release_name: "STRAY SHEEP",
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

const lastListen = {
  source: "listenbrainz",
  nowPlaying: false,
  track: { name: "Lemon", url: "https://musicbrainz.org/recording/rec-2" },
  artists: [{ name: "Kenshi Yonezu", url: "https://musicbrainz.org/artist/art-2" }],
  album: { name: "STRAY SHEEP", url: "https://musicbrainz.org/release/rel-2" },
  artworkUrl: "https://coverartarchive.org/release/caa-rel-2/12345-250.jpg",
  listenedAt: 1765300000,
};

type Routes = Record<string, () => Response | Promise<Response>>;

const getNowPlaying = () => nowplaying.handle(new Request("http://localhost/nowplaying"));

describe("/nowplaying", () => {
  const fetchMock = vi.fn<typeof fetch>();
  const route = (routes: Routes) =>
    fetchMock.mockImplementation(async (input) => {
      const handler = routes[String(input)];
      if (!handler) throw new Error(`Unexpected fetch ${String(input)}`);
      return handler();
    });

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(() => {});
    clearCiderCache();
    clearListenBrainzCache();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("returns the Cider track without calling ListenBrainz", async () => {
    route({ [CIDER_LINK_URL]: () => jsonResponse(ciderPlayingBody) });

    const response = await getNowPlaying();

    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("public, max-age=5");
    expect(await response.json()).toMatchObject({
      source: "cider",
      nowPlaying: true,
      track: { name: "On Video" },
      artworkUrl: expect.stringContaining("/300x300bb.jpg"),
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("falls back to the ListenBrainz last listen when Cider is paused", async () => {
    route({
      [CIDER_LINK_URL]: () => jsonResponse(ciderPausedBody),
      [PLAYING_NOW_URL]: () => jsonResponse(emptyPlayingNowBody),
      [LISTENS_URL]: () => jsonResponse(listensBody),
    });

    const response = await getNowPlaying();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(lastListen);
  });

  it.each([
    ["a network error", () => Promise.reject(new TypeError("fetch failed"))],
    ["a non-OK response", () => new Response("nope", { status: 500 })],
    ["bad JSON", () => new Response("{not json")],
  ])("falls back to ListenBrainz on %s from Cider", async (_, cider) => {
    route({
      [CIDER_LINK_URL]: cider,
      [PLAYING_NOW_URL]: () => jsonResponse(emptyPlayingNowBody),
      [LISTENS_URL]: () => jsonResponse(listensBody),
    });

    const response = await getNowPlaying();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(lastListen);
  });

  it("returns a typed 502 when Cider and ListenBrainz both fail", async () => {
    route({
      [CIDER_LINK_URL]: () => new Response("nope", { status: 500 }),
      [PLAYING_NOW_URL]: () => new Response("nope", { status: 500 }),
      [LISTENS_URL]: () => new Response("nope", { status: 500 }),
    });

    const response = await getNowPlaying();

    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: "ListenBrainz returned HTTP 500" });
  });

  it("returns 404 when Cider is idle and there are no listens", async () => {
    route({
      [CIDER_LINK_URL]: () => jsonResponse({ status: "offline", track: null }),
      [PLAYING_NOW_URL]: () => jsonResponse(emptyPlayingNowBody),
      [LISTENS_URL]: () => jsonResponse(emptyListensBody),
    });

    const response = await getNowPlaying();

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: "No listens found" });
  });

  it("serves a second request within 5 seconds from the cache", async () => {
    route({ [CIDER_LINK_URL]: () => jsonResponse(ciderPlayingBody) });

    await getNowPlaying();
    const second = await getNowPlaying();

    expect(second.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
