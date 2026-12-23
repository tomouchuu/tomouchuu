import { beforeEach, describe, expect, it, vi } from "vitest";
import { CalendarLoadError, fetchCalendarSlots } from "./calendar";

const calendarGet = vi.fn();

vi.mock("#lib/queries/index.ts", () => ({
  getApp: vi.fn(() => ({ api: { calendar: { get: calendarGet } } })),
}));

const range = { start: "2026-10-25T00:00:00.000Z", end: "2026-12-07T23:59:59.999Z" };

describe("fetchCalendarSlots", () => {
  beforeEach(() => {
    calendarGet.mockReset();
  });

  it("asks for the range and returns the slots", async () => {
    const slots = [{ start: "2026-11-10T09:00:00.000Z", end: "2026-11-10T10:00:00.000Z", allDay: false }];
    calendarGet.mockResolvedValue({ data: { slots, today: "2026-11-01" }, error: null });

    await expect(fetchCalendarSlots(range)).resolves.toEqual({ slots, today: "2026-11-01" });
    expect(calendarGet).toHaveBeenCalledWith({ query: range });
  });

  it("turns the dates Eden parses back into the strings the API sent", async () => {
    calendarGet.mockResolvedValue({
      data: {
        slots: [
          {
            start: new Date("2026-11-12T00:00:00.000Z"),
            end: new Date("2026-11-13T00:00:00.000Z"),
            allDay: true,
            startDate: new Date("2026-11-12"),
            endDate: new Date("2026-11-13"),
          },
        ],
        today: new Date("2026-11-01"),
      },
      error: null,
    });

    await expect(fetchCalendarSlots(range)).resolves.toEqual({
      slots: [
        {
          start: "2026-11-12T00:00:00.000Z",
          end: "2026-11-13T00:00:00.000Z",
          allDay: true,
          startDate: "2026-11-12",
          endDate: "2026-11-13",
        },
      ],
      today: "2026-11-01",
    });
  });

  it("checks error before data and throws the server's reason", async () => {
    calendarGet.mockResolvedValue({
      data: null,
      error: { status: 503, value: { error: "Calendar service is not configured" } },
    });

    const failure = fetchCalendarSlots(range);
    await expect(failure).rejects.toBeInstanceOf(CalendarLoadError);
    await expect(failure).rejects.toMatchObject({ status: 503, message: "Calendar service is not configured" });
  });

  it("falls back to a generic message for an error without a body", async () => {
    calendarGet.mockResolvedValue({ data: null, error: { status: 500, value: "oops" } });

    await expect(fetchCalendarSlots(range)).rejects.toThrow("Failed to fetch calendar data");
  });
});
