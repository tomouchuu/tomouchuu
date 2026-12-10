export type Theme = "light" | "dark";
export type ThemePreference = Theme | "system";

/** Order the theme toggle cycles through. */
export const THEME_PREFERENCES: readonly ThemePreference[] = ["light", "dark", "system"];

/**
 * localStorage key for the user's explicit choice. Kept identical to the key
 * the site previously used (mode-watcher) so stored "light"/"dark" values keep
 * working. The inline script in `src/app.html` reads the same key.
 */
export const THEME_STORAGE_KEY = "mode-watcher-mode";

/** Media query used to follow the OS/browser colour scheme. */
export const DARK_SCHEME_QUERY = "(prefers-color-scheme: dark)";

/** Class the Tailwind `dark` variant keys off (see `src/app.css`). */
export const DARK_CLASS = "dark";

/**
 * Browser toolbar colour (`<meta name="theme-color">`) for each theme. The
 * static meta tags and the inline script in `src/app.html` use the same values.
 */
export const THEME_COLORS: Readonly<Record<Theme, string>> = {
  light: "hsl(210 90% 98%)",
  dark: "hsl(215 40% 12%)"
};

/** Selects the `theme-color` meta tags declared in `src/app.html`. */
export const THEME_COLOR_SELECTOR = 'meta[name="theme-color"]';

export const isThemePreference = (value: unknown): value is ThemePreference =>
  typeof value === "string" && (THEME_PREFERENCES as readonly string[]).includes(value);

/** Turns a raw stored value into a preference, defaulting to "system". */
export const parseThemePreference = (value: string | null | undefined): ThemePreference =>
  isThemePreference(value) ? value : "system";

/** Resolves a preference to the theme that should actually be shown. */
export const resolveTheme = (preference: ThemePreference, systemPrefersDark: boolean): Theme => {
  if (preference === "system") {
    return systemPrefersDark ? "dark" : "light";
  }
  return preference;
};

/** The preference after `current` in the toggle's cycle. */
export const nextThemePreference = (current: ThemePreference): ThemePreference => {
  const index = THEME_PREFERENCES.indexOf(current);
  return THEME_PREFERENCES[(index + 1) % THEME_PREFERENCES.length];
};
