import { page } from "vitest/browser";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "vitest-browser-svelte";
import { THEME_STORAGE_KEY, themeState } from "#lib/theme/index.ts";
import { mockDarkSchemeQuery } from "#lib/theme/media-query-mock.ts";
import ThemeToggle from "./theme-toggle.svelte";

const toggleButton = () => page.getByRole("button", { name: /theme/i });

describe("ThemeToggle component", () => {
  beforeEach(() => {
    localStorage.clear();
    themeState.preference = "system";
    themeState.systemPrefersDark = false;
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it("starts on System with an accessible label", async () => {
    render(ThemeToggle);

    const button = toggleButton();
    await expect.element(button).toHaveAttribute("aria-label", "Theme: System. Switch to Light");
    await expect.element(button).toHaveAttribute("data-theme-preference", "system");
  });

  it("keeps the outline icon button styling", async () => {
    render(ThemeToggle);

    const button = toggleButton();
    await expect.element(button).toHaveClass(/outline/);
    await expect.element(button).toHaveClass(/cursor-pointer/);
    await expect.element(button).toBeEnabled();
  });

  it("cycles through the three options: Light, Dark, System", async () => {
    render(ThemeToggle);
    const button = toggleButton();

    await button.click();
    await expect.element(button).toHaveAttribute("data-theme-preference", "light");
    await expect.element(button).toHaveAttribute("aria-label", "Theme: Light. Switch to Dark");

    await button.click();
    await expect.element(button).toHaveAttribute("data-theme-preference", "dark");
    await expect.element(button).toHaveAttribute("aria-label", "Theme: Dark. Switch to System");

    await button.click();
    await expect.element(button).toHaveAttribute("data-theme-preference", "system");
    await expect.element(button).toHaveAttribute("aria-label", "Theme: System. Switch to Light");
  });

  it("persists each explicit choice", async () => {
    render(ThemeToggle);
    const button = toggleButton();

    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();

    await button.click();
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");

    await button.click();
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");

    await button.click();
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("system");
  });

  it("restores a stored choice once the theme state starts", async () => {
    localStorage.setItem(THEME_STORAGE_KEY, "dark");
    mockDarkSchemeQuery(false);
    const stop = themeState.start();

    render(ThemeToggle);

    await expect.element(toggleButton()).toHaveAttribute("data-theme-preference", "dark");
    stop();
  });
});
