import { describe, expect, it } from "vitest";
import { fetchCalendarSlots } from "./calendar";
import { fetchNowPlaying } from "./nowplaying";

/** Answers like the API does, so the real client reads it. */
const answering = (body: unknown) => (async () => Response.json(body)) as unknown as typeof fetch;

describe("the API client", () => {
  it("keeps a track that is named like a date as text", async () => {
    const track = { source: "cider", nowPlaying: true, track: { name: "10/10/2010" }, artists: [{ name: "2020-01-01" }] };

    await expect(fetchNowPlaying("http://localhost", answering(track))).resolves.toEqual(track);
  });

  it("keeps the calendar's dates and times as text", async () => {
    const answer = {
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
    };
    const range = { start: "2026-10-25T00:00:00.000Z", end: "2026-12-07T23:59:59.999Z" };

    await expect(fetchCalendarSlots(range, "http://localhost", answering(answer))).resolves.toEqual(answer);
  });
});
