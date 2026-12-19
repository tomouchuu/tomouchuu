import { page } from "vitest/browser";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "vitest-browser-svelte";
import { fetchPersonalData } from "#lib/queries/personal.ts";
import Timeline from "./index.svelte";

vi.mock("#lib/queries/personal.ts", () => ({
  fetchPersonalData: vi.fn(),
}));

const work = [
  { company: "Web Security", date: "March 2022 - Current", description: "Triage tools", title: "UI Engineer", url: "" },
];

describe("about/timeline", () => {
  beforeEach(() => {
    vi.mocked(fetchPersonalData).mockReset();
  });

  it("renders preloaded work at once without fetching or a skeleton", async () => {
    const { container } = await render(Timeline, { initialWork: work });

    expect(container.querySelector('[data-slot="skeleton"]')).toBeNull();
    await expect.element(page.getByText("March 2022 - Current")).toBeInTheDocument();
    expect(fetchPersonalData).not.toHaveBeenCalled();
  });

  it("fetches on mount when nothing was preloaded", async () => {
    vi.mocked(fetchPersonalData).mockResolvedValue({ name: "Thomas", contact: {}, work });
    await render(Timeline);

    await expect.element(page.getByText("March 2022 - Current")).toBeInTheDocument();
    expect(fetchPersonalData).toHaveBeenCalledTimes(1);
  });

  it("shows the error state when the fetch fails", async () => {
    vi.mocked(fetchPersonalData).mockRejectedValue(new Error("nope"));
    await render(Timeline);

    await expect.element(page.getByText("Could not load timeline.")).toBeInTheDocument();
  });
});
