import { page } from "vitest/browser";
import { describe, expect, it, vi } from "vitest";
import { render } from "vitest-browser-svelte";
import LanguageToggle from "./language-toggle.svelte";

vi.mock("#lib/paraglide/runtime.js", async (importOriginal) => ({
  ...(await importOriginal<typeof import("#lib/paraglide/runtime.js")>()),
  getLocale: vi.fn(() => "en"),
  setLocale: vi.fn(),
}));

describe("LanguageToggle component", () => {
  it("should display language flag emoji", async () => {
    render(LanguageToggle);

    const flag = page.getByText(/🇬🇧|🇯🇵/);
    await expect.element(flag).toBeInTheDocument();
  });

  it("says what the button does", async () => {
    render(LanguageToggle);

    const button = page.getByRole("button", { name: "Language: English. Switch to Japanese" });
    await expect.element(button).toBeInTheDocument();
  });

  it("should have cursor pointer", async () => {
    render(LanguageToggle);

    const button = page.getByRole("button");
    await expect.element(button).toHaveClass(/cursor-pointer/);
  });

  it("should call setLocale when clicked", async () => {
    const { setLocale } = await import("#lib/paraglide/runtime.js");
    const mockSetLocale = vi.mocked(setLocale);

    await render(LanguageToggle);

    // Not Playwright's click: it waits seconds while other specs run, and timed out on a busy machine.
    (page.getByRole("button").element() as HTMLElement).click();

    expect(mockSetLocale).toHaveBeenCalled();
  });
});
