import { page } from "vitest/browser";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "vitest-browser-svelte";
import { createQuery } from "@tanstack/svelte-query";
import { overwriteGetLocale } from "#lib/paraglide/runtime.js";
import NowPlaying from "./index.svelte";

vi.mock("@tanstack/svelte-query", () => ({
  createQuery: vi.fn(),
}));

const mockQuery = (query: Record<string, unknown>) => {
  vi.mocked(createQuery).mockReturnValue(query as unknown as ReturnType<typeof createQuery>);
};

// A tiny inline PNG so the browser spec never touches the network.
const ARTWORK =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

const ciderTrack = {
  source: "cider",
  nowPlaying: true,
  track: { name: "On Video", url: "https://music.apple.com/jp/album/on-video/1?i=2" },
  artists: [
    { name: "Phoebe Bridgers", url: "https://music.apple.com/jp/artist/phoebe-bridgers/3" },
    { name: "Guest" },
  ],
  album: { name: "Primetime", url: "https://music.apple.com/jp/album/primetime/1" },
  artworkUrl: ARTWORK,
};

describe("NowPlaying component", () => {
  beforeEach(() => {
    vi.mocked(createQuery).mockReset();
  });

  afterEach(() => {
    overwriteGetLocale(() => "en");
  });

  it("shows the Cider track with artwork and Apple Music links", async () => {
    mockQuery({ status: "success", data: ciderTrack });

    render(NowPlaying);

    await expect.element(page.getByText("Now playing:")).toBeInTheDocument();
    const artwork = page.getByRole("img", { name: "Primetime cover" });
    await expect.element(artwork).toHaveAttribute("src", ARTWORK);
    await expect.element(artwork).toHaveAttribute("loading", "lazy");
    await expect.element(artwork).toHaveAttribute("width", "48");

    const trackLink = page.getByRole("link", { name: "On Video" });
    await expect.element(trackLink).toHaveAttribute("href", "https://music.apple.com/jp/album/on-video/1?i=2");
    await expect.element(trackLink).toHaveAttribute("target", "_blank");
    await expect.element(trackLink).toHaveAttribute("rel", "noopener noreferrer");
    await expect
      .element(page.getByRole("link", { name: "Phoebe Bridgers" }))
      .toHaveAttribute("href", "https://music.apple.com/jp/artist/phoebe-bridgers/3");
    await expect
      .element(page.getByRole("link", { name: "Primetime" }))
      .toHaveAttribute("href", "https://music.apple.com/jp/album/primetime/1");
    await expect.element(page.getByText("Guest")).toBeInTheDocument();
    expect(page.getByRole("link").all()).toHaveLength(3);
  });

  it("polls every 10 seconds and pauses while the tab is hidden", () => {
    mockQuery({ status: "pending" });

    render(NowPlaying);

    const options = vi.mocked(createQuery).mock.calls[0][0]();
    expect(options).toMatchObject({
      queryKey: ["nowplaying"],
      refetchInterval: 10_000,
      refetchIntervalInBackground: false,
    });
  });

  it("shows the headphones icon when the artwork fails to load", async () => {
    mockQuery({ status: "success", data: { ...ciderTrack, artworkUrl: "data:image/png;base64,broken" } });

    render(NowPlaying);

    await expect.element(page.getByText("On Video")).toBeInTheDocument();
    await expect.element(page.getByRole("img", { name: "Primetime cover" })).not.toBeInTheDocument();
  });

  it("shows the ListenBrainz last listen as plain text when unmapped", async () => {
    mockQuery({
      status: "success",
      data: {
        source: "listenbrainz",
        nowPlaying: false,
        track: { name: "Lemon" },
        artists: [{ name: "Kenshi Yonezu" }],
        album: { name: "STRAY SHEEP" },
        listenedAt: 1765300000,
      },
    });

    render(NowPlaying);

    await expect.element(page.getByText("Last played:")).toBeInTheDocument();
    await expect.element(page.getByText("Lemon")).toBeInTheDocument();
    await expect.element(page.getByRole("link")).not.toBeInTheDocument();
    await expect.element(page.getByRole("img")).not.toBeInTheDocument();
  });

  it("shows an empty state when there are no listens", async () => {
    mockQuery({ status: "success", data: null });

    render(NowPlaying);

    await expect.element(page.getByText("Nothing played recently")).toBeInTheDocument();
  });

  it("keeps the last track when a refresh fails", async () => {
    mockQuery({ status: "error", data: ciderTrack, error: new Error("boom") });

    render(NowPlaying);

    await expect.element(page.getByRole("link", { name: "On Video" })).toBeInTheDocument();
    await expect.element(page.getByRole("img", { name: "Primetime cover" })).toBeInTheDocument();
    await expect.element(page.getByText("Could not load ListenBrainz data")).not.toBeInTheDocument();
  });

  it("puts the names inside each language's own phrase", async () => {
    const textOf = (container: HTMLElement) => container.querySelector("p")?.textContent?.replace(/\s+/g, " ").trim();
    mockQuery({ status: "success", data: ciderTrack });
    const english = await render(NowPlaying);
    expect(textOf(english.container)).toMatch(/ by Phoebe Bridgers, Guest from Primetime$/);
    await english.unmount();

    overwriteGetLocale(() => "ja");
    const japanese = await render(NowPlaying);
    expect(textOf(japanese.container)).toMatch(/^再生中： On Video アーティスト：Phoebe Bridgers, Guest アルバム：Primetime$/);
  });

  it("shows an error message when loading fails", async () => {
    mockQuery({ status: "error", data: undefined, error: new Error("boom") });

    render(NowPlaying);

    await expect.element(page.getByText("Could not load ListenBrainz data")).toBeInTheDocument();
  });
});
