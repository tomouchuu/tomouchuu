import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  THEME_COLORS,
  THEME_PREFERENCES,
  isThemePreference,
  nextThemePreference,
  parseThemePreference,
  resolveTheme
} from "./theme";

describe("theme helpers", () => {
  it("offers light, dark and system", () => {
    expect(THEME_PREFERENCES).toEqual(["light", "dark", "system"]);
  });

  it("recognises valid preferences only", () => {
    expect(isThemePreference("light")).toBe(true);
    expect(isThemePreference("dark")).toBe(true);
    expect(isThemePreference("system")).toBe(true);
    expect(isThemePreference("blue")).toBe(false);
    expect(isThemePreference(null)).toBe(false);
  });

  it("defaults to system when nothing (or junk) is stored", () => {
    expect(parseThemePreference(null)).toBe("system");
    expect(parseThemePreference(undefined)).toBe("system");
    expect(parseThemePreference("")).toBe("system");
    expect(parseThemePreference("sepia")).toBe("system");
  });

  it("keeps legacy stored light/dark values", () => {
    expect(parseThemePreference("light")).toBe("light");
    expect(parseThemePreference("dark")).toBe("dark");
    expect(parseThemePreference("system")).toBe("system");
  });

  it("resolves system from the OS preference", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
  });

  it("ignores the OS preference for an explicit choice", () => {
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
  });

  it("cycles light → dark → system → light", () => {
    expect(nextThemePreference("light")).toBe("dark");
    expect(nextThemePreference("dark")).toBe("system");
    expect(nextThemePreference("system")).toBe("light");
  });

  it("uses the theme-color values declared in app.html", () => {
    const appHtml = readFileSync(new URL("../../app.html", import.meta.url), "utf8");
    const scriptStart = appHtml.indexOf("<script>");

    // Static no-JS fallback tags, before the inline script so it can update them.
    const fallbackMeta = (scheme: string, color: string) =>
      `<meta name="theme-color" content="${color}" media="(prefers-color-scheme: ${scheme})" />`;
    for (const [scheme, color] of Object.entries(THEME_COLORS)) {
      const index = appHtml.indexOf(fallbackMeta(scheme, color));
      expect(index).toBeGreaterThan(-1);
      expect(index).toBeLessThan(scriptStart);
    }

    // The inline script picks the same colours before first paint.
    expect(appHtml).toContain(`dark ? "${THEME_COLORS.dark}" : "${THEME_COLORS.light}"`);
  });
});
