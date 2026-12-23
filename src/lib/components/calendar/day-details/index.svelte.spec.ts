import { page } from "vitest/browser";
import { expect, it } from "vitest";
import { render } from "vitest-browser-svelte";
import DayDetails from "./index.svelte";

it("lists two bookings with identical times", async () => {
  const slot = { start: "2026-11-10T09:00:00.000Z", end: "2026-11-10T10:00:00.000Z", allDay: false };

  render(DayDetails, { slots: [slot, { ...slot }], locale: "en", timeZone: "Europe/London" });

  await expect.element(page.getByRole("listitem").nth(1)).toBeInTheDocument();
  expect(page.getByRole("listitem").elements().map((item) => item.textContent?.includes("9:00 AM"))).toEqual([true, true]);
});
