import { page } from "vitest/browser";
import { afterEach, describe, expect, it } from "vitest";
import { render } from "vitest-browser-svelte";
import { overwriteGetLocale } from "#lib/paraglide/runtime.js";
import PageTestWrapper from "../test/PageTestWrapper.svelte";

const useLocale = (locale: "en" | "ja") => overwriteGetLocale(() => locale);

describe("/+page.svelte", () => {
  afterEach(() => {
    useLocale("en");
  });

  it("should render h1 with name", async () => {
    render(PageTestWrapper);

    const heading = page.getByRole("heading", { level: 1 });
    await expect.element(heading).toBeInTheDocument();
    await expect.element(page.getByRole("img", { name: "Thomas", exact: true })).toBeInTheDocument();
  });

  it("should render description paragraphs with work title and location", async () => {
    render(PageTestWrapper);

    const workTitle = page.getByText("Software Engineer");
    const location = page.getByText("Currently in Tokyo");

    await expect.element(workTitle).toBeInTheDocument();
    await expect.element(location).toBeInTheDocument();
  });

  it("should render a Calendar link next to the About link", async () => {
    render(PageTestWrapper);

    const about = page.getByRole("link", { name: "About" });
    const calendar = page.getByRole("link", { name: "Calendar" });
    await expect.element(calendar).toBeInTheDocument();
    await expect.element(calendar).toHaveAttribute("href", "/calendar");

    // Same row, and About comes first in document (keyboard) order.
    const aboutEl = about.element();
    const calendarEl = calendar.element();
    expect(calendarEl.parentElement).toBe(aboutEl.parentElement);
    expect(aboutEl.nextElementSibling).toBe(calendarEl);
    expect(calendarEl.className).toBe(aboutEl.className);
  });

  it("should show the Japanese labels on the ja page", async () => {
    useLocale("ja");
    render(PageTestWrapper);

    const calendar = page.getByRole("link", { name: "カレンダー" });
    await expect.element(calendar).toBeInTheDocument();
    await expect.element(calendar).toHaveAttribute("href", "/calendar");

    await expect.element(page.getByText("現在Tokyoにいます")).toBeInTheDocument();
    await expect.element(page.getByTitle("オンライン")).toBeInTheDocument();
    await expect.element(page.getByRole("link", { name: "メールを送る" })).toBeInTheDocument();

    const about = page.getByRole("link", { name: "概要" });
    await expect.element(about).toHaveAttribute("href", "/about");
  });

  it("should render main content section", async () => {
    render(PageTestWrapper);

    const main = page.getByRole("main");
    await expect.element(main).toBeInTheDocument();
  });
});
