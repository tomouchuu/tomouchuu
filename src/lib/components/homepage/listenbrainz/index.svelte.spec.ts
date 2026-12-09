import { page } from "vitest/browser";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "vitest-browser-svelte";
import { createQuery } from "@tanstack/svelte-query";
import ListenBrainz from "./index.svelte";

vi.mock("@tanstack/svelte-query", () => ({
  createQuery: vi.fn(),
}));

const mockQuery = (query: Record<string, unknown>) => {
  vi.mocked(createQuery).mockReturnValue(query as unknown as ReturnType<typeof createQuery>);
};

describe("ListenBrainz component", () => {
  beforeEach(() => {
    vi.mocked(createQuery).mockReset();
  });

  it("shows the track playing now with MusicBrainz links", async () => {
    mockQuery({
      status: "success",
      data: {
        track: "Idol",
        artist: "YOASOBI",
        release: "THE BOOK 3",
        nowPlaying: true,
        trackUrl: "https://musicbrainz.org/recording/rec-1",
        artistUrl: "https://musicbrainz.org/artist/art-1",
        releaseUrl: "https://musicbrainz.org/release/rel-1",
      },
    });

    render(ListenBrainz);

    await expect.element(page.getByText("Now playing:")).toBeInTheDocument();
    const trackLink = page.getByRole("link", { name: "Idol" });
    await expect.element(trackLink).toHaveAttribute("href", "https://musicbrainz.org/recording/rec-1");
    await expect.element(trackLink).toHaveAttribute("target", "_blank");
    await expect.element(trackLink).toHaveAttribute("rel", "noopener");
    await expect
      .element(page.getByRole("link", { name: "YOASOBI" }))
      .toHaveAttribute("href", "https://musicbrainz.org/artist/art-1");
    await expect
      .element(page.getByRole("link", { name: "THE BOOK 3" }))
      .toHaveAttribute("href", "https://musicbrainz.org/release/rel-1");
  });

  it("shows the last played track with cover art and plain text when unmapped", async () => {
    mockQuery({
      status: "success",
      data: {
        track: "Lemon",
        artist: "Kenshi Yonezu",
        release: "STRAY SHEEP",
        nowPlaying: false,
        listenedAt: 1765300000,
        coverArtUrl: "https://coverartarchive.org/release/caa-rel-2/12345-250.jpg",
      },
    });

    render(ListenBrainz);

    await expect.element(page.getByText("Last played:")).toBeInTheDocument();
    await expect.element(page.getByText("Lemon")).toBeInTheDocument();
    await expect.element(page.getByRole("link")).not.toBeInTheDocument();
    await expect
      .element(page.getByRole("img", { name: "STRAY SHEEP cover" }))
      .toHaveAttribute("src", "https://coverartarchive.org/release/caa-rel-2/12345-250.jpg");
  });

  it("shows an empty state when there are no listens", async () => {
    mockQuery({ status: "success", data: null });

    render(ListenBrainz);

    await expect.element(page.getByText("Nothing played recently")).toBeInTheDocument();
  });

  it("shows an error message when loading fails", async () => {
    mockQuery({ status: "error", data: undefined, error: new Error("boom") });

    render(ListenBrainz);

    await expect.element(page.getByText("Could not load ListenBrainz data")).toBeInTheDocument();
  });
});
