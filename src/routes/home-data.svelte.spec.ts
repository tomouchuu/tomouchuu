import { page } from "vitest/browser";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "vitest-browser-svelte";
import { QueryClient } from "@tanstack/svelte-query";
import type { NowPlaying } from "#lib/queries/nowplaying.ts";
import type { PersonalData } from "#lib/queries/personal.ts";
import { fetchNowPlaying } from "#lib/queries/nowplaying.ts";
import { fetchPersonalData } from "#lib/queries/personal.ts";
import HomeQueryTestWrapper from "../test/HomeQueryTestWrapper.svelte";
import { load } from "./+page";

// #48: the home page must show every social link and the now-playing links
// whenever the data arrives, and must not wait for the APIs to hydrate.

vi.mock("$app/env", () => ({ browser: true, dev: false }));
vi.mock("#lib/queries/personal.ts", () => ({ fetchPersonalData: vi.fn() }));
vi.mock("#lib/queries/nowplaying.ts", () => ({
  fetchNowPlaying: vi.fn(),
  NOW_PLAYING_POLL_MS: 10_000,
}));

const contact = {
  email: "test@example.com",
  twitter: "https://twitter.com/test",
  github: "https://github.com/test",
  instagram: "https://instagram.com/test",
  applemusic: "https://music.apple.com/profile/test",
  listenbrainz: "https://listenbrainz.org/user/test/",
  discord: "discord:test",
  youtube: "https://www.youtube.com/@test",
  twitch: "https://www.twitch.tv/test",
  linkedin: "https://www.linkedin.com/in/test/",
  cv: "https://example.com/cv.pdf",
};
const personal: PersonalData = {
  name: "Thomas Moore",
  location: "Tokyo, Japan",
  contact,
  work: [{ company: "Co", date: "2024", description: "", title: "Software Engineer", url: "" }],
};
const nowPlaying: NowPlaying = {
  source: "cider",
  nowPlaying: true,
  track: { name: "Test Track", url: "https://example.com/track" },
  artists: [{ name: "Test Artist", url: "https://example.com/artist" }],
  album: { name: "Test Release", url: "https://example.com/album" },
};

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((r) => (resolve = r));
  return { promise, resolve };
}

const socialLinks = () => document.querySelectorAll("a.socials");
const newClient = () => new QueryClient({ defaultOptions: { queries: { retry: false } } });

describe("home page data (#48)", () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = newClient();
  });

  afterEach(() => {
    queryClient.clear();
    vi.mocked(fetchPersonalData).mockReset();
    vi.mocked(fetchNowPlaying).mockReset();
  });

  it("shows every social link when the personal data resolves after mount", async () => {
    const personalRequest = deferred<PersonalData>();
    vi.mocked(fetchPersonalData).mockReturnValue(personalRequest.promise);
    vi.mocked(fetchNowPlaying).mockResolvedValue(nowPlaying);

    render(HomeQueryTestWrapper, { queryClient });
    await expect.element(page.getByRole("link", { name: "About" })).toBeInTheDocument();
    expect(socialLinks()).toHaveLength(0);

    personalRequest.resolve(personal);

    await expect.element(page.getByText("Software Engineer")).toBeInTheDocument();
    await expect.poll(() => socialLinks().length).toBe(Object.keys(contact).length);
    await expect.element(page.getByRole("link", { name: "Email me" })).toHaveAttribute(
      "href",
      "mailto:test@example.com",
    );
  });

  it("shows every social link and the now-playing links when the data is already cached", async () => {
    queryClient.setQueryData(["personal"], personal);
    queryClient.setQueryData(["nowplaying"], nowPlaying);

    render(HomeQueryTestWrapper, { queryClient });

    await expect.poll(() => socialLinks().length).toBe(Object.keys(contact).length);
    await expect.element(page.getByRole("link", { name: "Test Track" })).toBeInTheDocument();
    await expect.element(page.getByRole("link", { name: "Test Artist" })).toBeInTheDocument();
    await expect.element(page.getByRole("link", { name: "Test Release" })).toBeInTheDocument();
  });

  it("hydrates without waiting for a slow API, then fills in each part as it resolves", async () => {
    // What the browser does on a first visit: run the load, then hydrate the page.
    const personalRequest = deferred<PersonalData>();
    const nowPlayingRequest = deferred<NowPlaying | null>();
    vi.mocked(fetchPersonalData).mockReturnValue(personalRequest.promise);
    vi.mocked(fetchNowPlaying).mockReturnValue(nowPlayingRequest.promise);

    const loaded = load({
      fetch: globalThis.fetch,
      parent: async () => ({ queryClient }),
      url: new URL("https://tomo.uchuu.dev/"),
    } as unknown as Parameters<typeof load>[0]);
    const settled = await Promise.race([
      Promise.resolve(loaded).then(() => "loaded"),
      new Promise((r) => setTimeout(() => r("still waiting"), 500)),
    ]);
    expect(settled).toBe("loaded");

    render(HomeQueryTestWrapper, { queryClient });
    await expect.element(page.getByRole("link", { name: "Calendar" })).toBeInTheDocument();

    // Personal data first: the socials appear while now-playing is still pending.
    personalRequest.resolve(personal);
    await expect.poll(() => socialLinks().length).toBe(Object.keys(contact).length);

    nowPlayingRequest.resolve(nowPlaying);
    await expect.element(page.getByRole("link", { name: "Test Track" })).toBeInTheDocument();

    // The load started each request once; the components reused them.
    expect(fetchPersonalData).toHaveBeenCalledTimes(1);
    expect(fetchNowPlaying).toHaveBeenCalledTimes(1);
  });

  it("recovers when the first personal request fails during hydration", async () => {
    vi.mocked(fetchPersonalData)
      .mockRejectedValueOnce(new Error("Could not load personal data"))
      .mockResolvedValueOnce(personal);
    vi.mocked(fetchNowPlaying).mockResolvedValue(nowPlaying);

    await load({
      fetch: globalThis.fetch,
      parent: async () => ({ queryClient }),
      url: new URL("https://tomo.uchuu.dev/"),
    } as unknown as Parameters<typeof load>[0]);
    render(HomeQueryTestWrapper, { queryClient });

    await expect
      .poll(() => socialLinks().length, { timeout: 5000 })
      .toBe(Object.keys(contact).length);
    expect(fetchPersonalData).toHaveBeenCalledTimes(2);
  });
});
