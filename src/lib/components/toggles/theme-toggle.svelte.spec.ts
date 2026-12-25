import { page } from "vitest/browser";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "vitest-browser-svelte";
import { THEME_STORAGE_KEY, themeState } from "#lib/theme/index.ts";
import { mockDarkSchemeQuery } from "#lib/theme/media-query-mock.ts";
import ThemeToggle from "./theme-toggle.svelte";

const toggleButton = () => page.getByRole("button", { name: /theme/i });
/** Not `button.click()`: that waits seconds for the browser while other specs run, and timed out on a busy machine. */
const click = () => (toggleButton().element() as HTMLElement).click();

describe("ThemeToggle component", () => {
  beforeEach(() => {
    localStorage.clear();
    themeState.preference = "system";
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it("shows a pointer cursor", async () => {
    render(ThemeToggle);

    await expect.element(toggleButton()).toHaveClass(/cursor-pointer/);
  });

  it("cycles through the three options: Light, Dark, System", async () => {
    await render(ThemeToggle);
    const button = toggleButton();

    click();
    await expect.element(button).toHaveAttribute("data-theme-preference", "light");
    await expect.element(button).toHaveAttribute("aria-label", "Theme: Light. Switch to Dark");

    click();
    await expect.element(button).toHaveAttribute("data-theme-preference", "dark");
    await expect.element(button).toHaveAttribute("aria-label", "Theme: Dark. Switch to System");

    click();
    await expect.element(button).toHaveAttribute("data-theme-preference", "system");
    await expect.element(button).toHaveAttribute("aria-label", "Theme: System. Switch to Light");
  });

  it("persists each explicit choice", async () => {
    await render(ThemeToggle);

    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();

    click();
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");

    click();
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");

    click();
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
