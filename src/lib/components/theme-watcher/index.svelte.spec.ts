import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "vitest-browser-svelte";
import { THEME_STORAGE_KEY, themeState } from "#lib/theme/index.ts";
import { mockDarkSchemeQuery } from "#lib/theme/media-query-mock.ts";
import ThemeWatcher from "./index.svelte";

const root = document.documentElement;

describe("ThemeWatcher component", () => {
  beforeEach(() => {
    localStorage.clear();
    themeState.preference = "system";
    root.classList.remove("dark");
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    root.classList.remove("dark");
    root.style.colorScheme = "";
  });

  it("defaults to System and follows a dark OS without storing anything", async () => {
    mockDarkSchemeQuery(true);
    render(ThemeWatcher);

    await expect.poll(() => root.classList.contains("dark")).toBe(true);
    expect(root.style.colorScheme).toBe("dark");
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

    media.setDark(true);
    await expect.poll(() => root.classList.contains("dark")).toBe(true);

    media.setDark(false);
    await expect.poll(() => root.classList.contains("dark")).toBe(false);
  });

  it("ignores OS changes for an explicit choice, and follows again after picking System", async () => {
    localStorage.setItem(THEME_STORAGE_KEY, "light");
    const media = mockDarkSchemeQuery(false);
    render(ThemeWatcher);
    await expect.poll(() => themeState.preference).toBe("light");

    media.setDark(true);
    await expect.poll(() => themeState.systemPrefersDark).toBe(true);
    expect(root.classList.contains("dark")).toBe(false);

    themeState.setPreference("system");
    await expect.poll(() => root.classList.contains("dark")).toBe(true);
  });

  it("restores a legacy stored dark value", async () => {
    localStorage.setItem(THEME_STORAGE_KEY, "dark");
    mockDarkSchemeQuery(false);
    render(ThemeWatcher);

    await expect.poll(() => root.classList.contains("dark")).toBe(true);
    expect(themeState.preference).toBe("dark");
  });

  it("stops listening to the OS when unmounted", async () => {
    const media = mockDarkSchemeQuery(false);
    const { unmount } = await render(ThemeWatcher);
    await expect.poll(() => media.listenerCount()).toBe(1);

    await unmount();
    expect(media.listenerCount()).toBe(0);
  });
});
