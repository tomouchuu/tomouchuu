import { describe, expect, it } from "vitest";
import config from "../../../../cloudflare.config";
import { sampleSlots } from "./sample-slots";

const DAY_MS = 86_400_000;

describe("sampleSlots", () => {
  it("has timed and all-day slots in every month, sorted, inside the range and without exact repeats", () => {
    for (let month = 0; month < 24; month++) {
      const start = new Date(Date.UTC(2026, month, 1));
      const end = new Date(Date.UTC(2026, month + 1, 1));
      const slots = sampleSlots(start, end);

      expect(slots.some((slot) => slot.allDay)).toBe(true);
      expect(slots.some((slot) => !slot.allDay)).toBe(true);
      expect(slots.every((slot) => new Date(slot.start) < end && new Date(slot.end) > start)).toBe(true);
      expect(slots.map((slot) => slot.start)).toEqual(slots.map((slot) => slot.start).sort());
      expect(new Set(slots.map((slot) => JSON.stringify(slot))).size).toBe(slots.length);
    }
  });

  it("gives a day the same times whatever range it is asked in", () => {
    const from = Date.UTC(2026, 10, 1);
    const month = sampleSlots(new Date(from), new Date(from + 30 * DAY_MS));
    const byDay = Array.from({ length: 30 }, (_, i) =>
      sampleSlots(new Date(from + i * DAY_MS), new Date(from + (i + 1) * DAY_MS)),
    ).flat();

    expect(new Set(byDay.map((slot) => JSON.stringify(slot)))).toEqual(new Set(month.map((slot) => JSON.stringify(slot))));
  });
});

describe("cloudflare.config.ts", () => {
  const envFor = async (isPreview: boolean) => {
    const resolved = await (typeof config === "function" ? config({ isPreview, mode: "production" }) : config);
    return resolved.worker?.env as Record<string, unknown>;
  };

  it("gives Previews the sample calendar and no Fastmail secrets", async () => {
    const env = await envFor(true);

    expect(Object.keys(env)).toEqual(["CALENDAR_SOURCE"]);
    expect(JSON.stringify(env.CALENDAR_SOURCE)).toContain('"sample"');
  });

  it("gives production the live calendar", async () => {
    const env = await envFor(false);

    expect(JSON.stringify(env.CALENDAR_SOURCE)).toContain('"live"');
    expect(Object.keys(env)).toContain("FASTMAIL_APP_PASSWORD");
  });
});
