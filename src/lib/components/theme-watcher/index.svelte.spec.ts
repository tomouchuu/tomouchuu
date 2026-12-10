import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "vitest-browser-svelte";
import {
  THEME_COLORS,
  THEME_COLOR_SELECTOR,
  THEME_STORAGE_KEY,
  themeState
} from "#lib/theme/index.ts";
import { mockDarkSchemeQuery } from "#lib/theme/media-query-mock.ts";
import ThemeWatcher from "./index.svelte";

const root = document.documentElement;

/** Content of the `theme-color` meta tag the browser would use. */
const themeColor = () =>
  document.querySelector<HTMLMetaElement>(THEME_COLOR_SELECTOR)?.content ?? null;
const themeColors = () =>
  Array.from(document.querySelectorAll<HTMLMetaElement>(THEME_COLOR_SELECTOR), (meta) => meta.content);

describe("ThemeWatcher component", () => {
  beforeEach(() => {
    localStorage.clear();
    themeState.preference = "system";
    root.classList.remove("dark");
    // The fallback tags from app.html, before any script has touched them.
    document.head.insertAdjacentHTML(
      "beforeend",
      `<meta name="theme-color" content="${THEME_COLORS.light}" media="(prefers-color-scheme: light)" />` +
        `<meta name="theme-color" content="${THEME_COLORS.dark}" media="(prefers-color-scheme: dark)" />`
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    root.classList.remove("dark");
    root.style.colorScheme = "";
    for (const meta of document.querySelectorAll(THEME_COLOR_SELECTOR)) meta.remove();
  });

  it("defaults to System and follows a dark OS without storing anything", async () => {
    mockDarkSchemeQuery(true);
    render(ThemeWatcher);

    await expect.poll(() => root.classList.contains("dark")).toBe(true);
    expect(root.style.colorScheme).toBe("dark");
    expect(themeColors()).toEqual([THEME_COLORS.dark, THEME_COLORS.dark]);
    expect(themeState.preference).toBe("system");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
  });

  it("defaults to light for a light OS", async () => {
    mockDarkSchemeQuery(false);
    render(ThemeWatcher);

    await expect.poll(() => root.style.colorScheme).toBe("light");
    expect(root.classList.contains("dark")).toBe(false);
  });

  it("updates live when the OS scheme changes while System is selected", async () => {
    const media = mockDarkSchemeQuery(false);
    render(ThemeWatcher);
    await expect.poll(() => root.style.colorScheme).toBe("light");

    expect(themeColor()).toBe(THEME_COLORS.light);

    media.setDark(true);
    await expect.poll(() => root.classList.contains("dark")).toBe(true);
    expect(themeColor()).toBe(THEME_COLORS.dark);

    media.setDark(false);
    await expect.poll(() => root.classList.contains("dark")).toBe(false);
    expect(themeColor()).toBe(THEME_COLORS.light);
  });

  it("uses the dark theme-color after choosing Dark while the OS is light", async () => {
    mockDarkSchemeQuery(false);
    render(ThemeWatcher);
    await expect.poll(() => themeColor()).toBe(THEME_COLORS.light);

    themeState.setPreference("dark");
    await expect.poll(() => themeColors()).toEqual([THEME_COLORS.dark, THEME_COLORS.dark]);
  });

  it("uses the light theme-color after choosing Light while the OS is dark", async () => {
    mockDarkSchemeQuery(true);
    render(ThemeWatcher);
    await expect.poll(() => themeColor()).toBe(THEME_COLORS.dark);

    themeState.setPreference("light");
    await expect.poll(() => themeColors()).toEqual([THEME_COLORS.light, THEME_COLORS.light]);
  });

  it("ignores OS changes for an explicit choice, and follows again after picking System", async () => {
    localStorage.setItem(THEME_STORAGE_KEY, "light");
    const media = mockDarkSchemeQuery(false);
    render(ThemeWatcher);
    await expect.poll(() => themeState.preference).toBe("light");

    media.setDark(true);
    await expect.poll(() => themeState.systemPrefersDark).toBe(true);
    expect(root.classList.contains("dark")).toBe(false);
    expect(themeColor()).toBe(THEME_COLORS.light);

    themeState.setPreference("system");
    await expect.poll(() => root.classList.contains("dark")).toBe(true);
    expect(themeColor()).toBe(THEME_COLORS.dark);
  });

  it("restores a legacy stored dark value", async () => {
    localStorage.setItem(THEME_STORAGE_KEY, "dark");
    mockDarkSchemeQuery(false);
    render(ThemeWatcher);

    await expect.poll(() => root.classList.contains("dark")).toBe(true);
    expect(themeState.preference).toBe("dark");
    expect(themeColor()).toBe(THEME_COLORS.dark);
  });

  it("restores a legacy stored light value while the OS is dark", async () => {
    localStorage.setItem(THEME_STORAGE_KEY, "light");
    mockDarkSchemeQuery(true);
    render(ThemeWatcher);

    await expect.poll(() => themeState.preference).toBe("light");
    await expect.poll(() => themeColor()).toBe(THEME_COLORS.light);
    expect(root.classList.contains("dark")).toBe(false);
  });

  it("stops listening to the OS when unmounted", async () => {
    const media = mockDarkSchemeQuery(false);
    const { unmount } = await render(ThemeWatcher);
    await expect.poll(() => media.listenerCount()).toBe(1);

    await unmount();
    expect(media.listenerCount()).toBe(0);
  });
});
