import { vi } from "vitest";

/** A controllable stand-in for `window.matchMedia("(prefers-color-scheme: dark)")`. */
export const mockDarkSchemeQuery = (initiallyDark: boolean) => {
  const listeners = new Set<(event: MediaQueryListEvent) => void>();
  const query = {
    matches: initiallyDark,
    media: "(prefers-color-scheme: dark)",
    onchange: null,
    addEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) => {
      listeners.add(listener);
    },
    removeEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) => {
      listeners.delete(listener);
    },
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(() => true)
  };

  const spy = vi
    .spyOn(window, "matchMedia")
    .mockImplementation(() => query as unknown as MediaQueryList);

  return {
    spy,
    listenerCount: () => listeners.size,
    /** Simulates the OS switching colour scheme. */
    setDark(dark: boolean) {
      query.matches = dark;
      for (const listener of listeners) {
        listener({ matches: dark, media: query.media } as MediaQueryListEvent);
      }
    }
  };
};
