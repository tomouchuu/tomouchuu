import { page } from "vitest/browser";
import { afterEach, describe, expect, it } from "vitest";
import { render } from "vitest-browser-svelte";
import { overwriteGetLocale } from "#lib/paraglide/runtime.js";
import About from "./+page.svelte";

const xLinks = [
  { name: "Theo", href: "https://x.com/theo" },
  { name: "Kit Langton", href: "https://x.com/kitlangton" },
  { name: "Poteto", href: "https://x.com/poteto" },
  { name: "Thariq", href: "https://x.com/trq212" },
];

const tomestoneHref = "https://tomestone.gg/character/16899179/tomo-uchuu";

const useLocale = (locale: "en" | "ja") => overwriteGetLocale(() => locale);

describe("/about/+page.svelte", () => {
  afterEach(() => {
    useLocale("en");
  });

  it("should render main content section", async () => {
    render(About);

    const main = page.getByRole("main");
    await expect.element(main).toBeInTheDocument();
  });

  it("should render breadcrumb navigation link to home", async () => {
    render(About);

    const homeLink = page.getByRole("link", { name: /home/i });
    await expect.element(homeLink).toBeInTheDocument();
    await expect.element(homeLink).toHaveAttribute("href", "/");
  });

  it('should contain a title tag in head', async () => {
    render(About);

    const titleElement = document.querySelector('title');
    expect(titleElement).toBeTruthy();
  });

  describe("in English", () => {
    it("should render the key bio sentences", async () => {
      useLocale("en");
      render(About);

      await expect.element(page.getByText("So hello there, I'm Thomas.")).toBeInTheDocument();
      await expect.element(page.getByText(/^I'm a UI engineer\. At the day job/)).toBeInTheDocument();
      await expect.element(page.getByText(/That's Endfield, my bot \+ software factory/)).toBeInTheDocument();
      await expect
        .element(page.getByText("For tech inspiration I keep coming back to Theo, Kit Langton, Poteto and Thariq. Outside of tech inspirations, my main reason for living is Sayucha. Though Aoko, Arisu and Nachika keep me focused too."))
        .toBeInTheDocument();
      await expect.element(page.getByText(/Gaming-wise it's Arknights: Endfield right now\./)).toBeInTheDocument();
      await expect.element(page.getByText(/though a new drum kit is coming soon\.$/)).toBeInTheDocument();
    });

    it("should link the four inspirations to X with titles", async () => {
      useLocale("en");
      render(About);

      for (const { name, href } of xLinks) {
        const link = page.getByRole("link", { name, exact: true });
        await expect.element(link).toHaveAttribute("href", href);
        await expect.element(link).toHaveAttribute("title", `${name} on X`);
      }
    });

    it("should link to the FF14 character on tomestone", async () => {
      useLocale("en");
      render(About);

      const link = page.getByRole("link", { name: "here", exact: true });
      await expect.element(link).toHaveAttribute("href", tomestoneHref);
      await expect.element(link).toHaveAttribute("title", "Tomo's FF14 character");
    });

    it("should emphasise soon", async () => {
      useLocale("en");
      render(About);

      await expect.element(page.getByRole("emphasis")).toHaveTextContent("soon");
    });
  });

  describe("in Japanese", () => {
    it("should render the Japanese bio with the hiragana names", async () => {
      useLocale("ja");
      render(About);

      await expect.element(page.getByText("こんにちは、トーマスです。")).toBeInTheDocument();
      await expect
        .element(page.getByText("技術面での刺激は、Theo、Kit Langton、Poteto、Thariqです。技術以外の刺激で言うと、僕の生きがいはさゆちゃです。あおこ、ありす、なちかにも集中させてもらっています。"))
        .toBeInTheDocument();
      await expect.element(page.getByText(/キャラクターはこちらで見られます。$/)).toBeInTheDocument();
      await expect.element(page.getByText(/新しいドラムセットももうすぐ来ます。$/)).toBeInTheDocument();
      await expect.element(page.getByText("So hello there, I'm Thomas.")).not.toBeInTheDocument();
    });

    it("should keep the X and tomestone links", async () => {
      useLocale("ja");
      render(About);

      for (const { name, href } of xLinks) {
        const link = page.getByRole("link", { name, exact: true });
        await expect.element(link).toHaveAttribute("href", href);
        await expect.element(link).toHaveAttribute("title", `Xの${name}`);
      }

      const tomestone = page.getByRole("link", { name: "こちら", exact: true });
      await expect.element(tomestone).toHaveAttribute("href", tomestoneHref);
    });

    it("should emphasise もうすぐ", async () => {
      useLocale("ja");
      render(About);

      await expect.element(page.getByRole("emphasis")).toHaveTextContent("もうすぐ");
    });
  });
});
