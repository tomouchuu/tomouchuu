export {
  DARK_CLASS,
  DARK_SCHEME_QUERY,
  THEME_COLORS,
  THEME_COLOR_SELECTOR,
  THEME_PREFERENCES,
  THEME_STORAGE_KEY,
  isThemePreference,
  nextThemePreference,
  parseThemePreference,
  resolveTheme
} from "./theme";
export type { Theme, ThemePreference } from "./theme";
export { ThemeState, applyTheme, themeState } from "./theme-state.svelte";
