import { afterEach, describe, expect, it, vi } from "vitest";
import appHtml from "../../app.html?raw";
import { mockDarkSchemeQuery } from "./media-query-mock";
import { THEME_COLORS, THEME_COLOR_SELECTOR, THEME_STORAGE_KEY } from "./theme";

const root = document.documentElement;

// The pre-paint script and the theme-color meta tags exactly as shipped in app.html.
const inlineScript = /<script>([\s\S]*?)<\/script>/.exec(appHtml)?.[1] ?? "";
const metaTags = appHtml.match(/<meta name="theme-color"[^>]*>/g) ?? [];

const runInlineScript = () => {
  document.head.insertAdjacentHTML("beforeend", metaTags.join(""));
  new Function(inlineScript)();
};

const themeColors = () =>
  Array.from(document.querySelectorAll<HTMLMetaElement>(THEME_COLOR_SELECTOR), (meta) => meta.content);

describe("app.html inline theme script", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    for (const meta of document.querySelectorAll(THEME_COLOR_SELECTOR)) meta.remove();
    root.classList.remove("dark");
    root.style.colorScheme = "";
  });

  it("ships a script and both fallback meta tags", () => {
    expect(inlineScript).toContain(THEME_STORAGE_KEY);
    expect(metaTags).toHaveLength(2);
  });

  it("uses the dark colour when Dark is stored and the OS is light", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "dark");
    mockDarkSchemeQuery(false);
    runInlineScript();

    expect(root.classList.contains("dark")).toBe(true);
    expect(themeColors()).toEqual([THEME_COLORS.dark, THEME_COLORS.dark]);
  });

  it("uses the light colour when Light is stored and the OS is dark", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "light");
    mockDarkSchemeQuery(true);
    runInlineScript();

    expect(root.classList.contains("dark")).toBe(false);
    expect(themeColors()).toEqual([THEME_COLORS.light, THEME_COLORS.light]);
  });

  it.each([
    { stored: null, osDark: true, theme: "dark" },
    { stored: null, osDark: false, theme: "light" },
    { stored: "system", osDark: true, theme: "dark" },
    { stored: "system", osDark: false, theme: "light" },
    { stored: "junk", osDark: true, theme: "dark" }
  ] as const)(
    "follows the OS ($theme) when stored value is $stored",
    ({ stored, osDark, theme }) => {
      if (stored !== null) localStorage.setItem(THEME_STORAGE_KEY, stored);
      mockDarkSchemeQuery(osDark);
      runInlineScript();

      expect(root.style.colorScheme).toBe(theme);
      expect(themeColors()).toEqual([THEME_COLORS[theme], THEME_COLORS[theme]]);
    }
  );
});
