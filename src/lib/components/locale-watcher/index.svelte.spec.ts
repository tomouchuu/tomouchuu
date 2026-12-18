import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { render } from "vitest-browser-svelte";
import { cookieName, setLocale } from "#lib/paraglide/runtime.js";
import LocaleWatcher from "./index.svelte";

const root = document.documentElement;

/** Set the locale cookie the way Paraglide's setLocale does, without a reload. */
const setLocaleCookie = (locale: "en" | "ja") => {
  document.cookie = `${cookieName}=${locale}; path=/`;
};

describe("LocaleWatcher component", () => {
  beforeEach(() => {
    root.lang = "en";
  });

  afterEach(() => {
    document.cookie = `${cookieName}=; path=/; max-age=0`;
    root.lang = "en";
  });

  it("keeps lang=\"en\" for the English locale", async () => {
    setLocaleCookie("en");
    await render(LocaleWatcher);

    await expect.poll(() => root.lang).toBe("en");
  });

  it("sets lang=\"ja\" for the Japanese locale", async () => {
    setLocaleCookie("ja");
    await render(LocaleWatcher);

    await expect.poll(() => root.lang).toBe("ja");
  });

  it("updates lang when the language is switched", async () => {
    setLocaleCookie("ja");
    const first = await render(LocaleWatcher);
    await expect.poll(() => root.lang).toBe("ja");
    await first.unmount();

    // The toggle calls setLocale, which writes the cookie and reloads; the
    // remount stands in for the reload.
    setLocale("en", { reload: false });
    const second = await render(LocaleWatcher);
    await expect.poll(() => root.lang).toBe("en");
    await second.unmount();

    setLocale("ja", { reload: false });
    await render(LocaleWatcher);
    await expect.poll(() => root.lang).toBe("ja");
  });
});
