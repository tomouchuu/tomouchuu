import {
  DARK_CLASS,
  DARK_SCHEME_QUERY,
  THEME_COLORS,
  THEME_COLOR_SELECTOR,
  THEME_STORAGE_KEY,
  parseThemePreference,
  resolveTheme
} from "./theme";
import type { Theme, ThemePreference } from "./theme";

const readStoredPreference = (): ThemePreference => {
  try {
    return parseThemePreference(localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return "system";
  }
};

const writeStoredPreference = (preference: ThemePreference) => {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    // Storage can be unavailable (private mode, blocked site data); the choice
    // still applies for this page view.
  }
};

export class ThemeState {
  /** The user's choice; "system" until they pick something. */
  preference = $state<ThemePreference>("system");
  /** Whether the OS/browser currently prefers a dark colour scheme. */
  systemPrefersDark = $state(false);

  /** The theme actually shown. */
  get resolved(): Theme {
    return resolveTheme(this.preference, this.systemPrefersDark);
  }

  /**
   * Loads the stored choice and starts following the OS colour scheme.
   * Never writes to storage. Returns a cleanup function.
   */
  start(): () => void {
    this.preference = readStoredPreference();

    if (typeof window.matchMedia !== "function") {
      return () => {};
    }

    const query = window.matchMedia(DARK_SCHEME_QUERY);
    this.systemPrefersDark = query.matches;

    const onChange = (event: MediaQueryListEvent) => {
      this.systemPrefersDark = event.matches;
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }

  /** Records an explicit choice from the user and persists it. */
  setPreference(preference: ThemePreference) {
    this.preference = preference;
    writeStoredPreference(preference);
  }
}

/**
 * Applies a resolved theme the same way the inline script in `app.html` does:
 * the `dark` class, `color-scheme`, and every `theme-color` meta's content (so
 * the toolbar follows the chosen theme, not just the OS scheme).
 */
export const applyTheme = (theme: Theme, root: HTMLElement = document.documentElement) => {
  root.classList.toggle(DARK_CLASS, theme === "dark");
  root.style.colorScheme = theme;
  for (const meta of root.ownerDocument.querySelectorAll<HTMLMetaElement>(THEME_COLOR_SELECTOR)) {
    meta.content = THEME_COLORS[theme];
  }
};

/** Shared theme state for the app. */
export const themeState = new ThemeState();
