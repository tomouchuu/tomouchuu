import { page } from "vitest/browser";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "vitest-browser-svelte";
import { overwriteGetLocale } from "#lib/paraglide/runtime.js";
import { mockPage, setMockUrl } from "../../test/mock-app-state.svelte.ts";
import CalendarPage from "../../test/CalendarPageTestWrapper.svelte";

vi.mock("$app/state", async () => ({
  page: (await import("../../test/mock-app-state.svelte.ts")).mockPage,
}));
vi.mock("$app/navigation", async () => {
  const { setMockUrl: navigate } = await import("../../test/mock-app-state.svelte.ts");
  return { goto: vi.fn(async (href: string) => navigate(href)) };
});

const { goto } = await import("$app/navigation");

// November 2026, made-up busy times only.
const slots = [
  { start: "2026-11-10T09:00:00.000Z", end: "2026-11-10T10:00:00.000Z", allDay: false },
  {
    start: "2026-11-12T00:00:00.000Z",
    end: "2026-11-13T00:00:00.000Z",
    allDay: true,
    startDate: "2026-11-12",
    endDate: "2026-11-13",
  },
  // 20:00-21:00 in London on the 15th; 05:00-06:00 on the 16th in Tokyo.
  { start: "2026-11-15T20:00:00.000Z", end: "2026-11-15T21:00:00.000Z", allDay: false },
];

const useLocale = (locale: "en" | "ja") => overwriteGetLocale(() => locale);

/** Stubs the network boundary: every `/api/calendar` request gets `respond()`. */
const stubCalendarApi = (respond: () => Response) => {
  const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
    const url = new URL(input instanceof Request ? input.url : String(input), location.href);
    if (url.pathname !== "/api/calendar") throw new Error(`Unexpected fetch ${url}`);
    return respond();
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

const ok = () => Response.json({ slots, today: "2026-11-10" });

const day = (name: string | RegExp) => page.getByRole("button", { name });

describe("/calendar/+page.svelte", () => {
  beforeEach(async () => {
    useLocale("en");
    setMockUrl("/calendar?month=2026-11&timezone=Europe/London");
    vi.mocked(goto).mockClear();
    await page.viewport(1280, 900);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders the month grid from /api/calendar, with busy days marked", async () => {
    const fetchMock = stubCalendarApi(ok);
    render(CalendarPage);

    await expect.element(page.getByRole("heading", { level: 1, name: "Thomas' schedule" })).toBeInTheDocument();
    await expect.element(page.getByRole("heading", { level: 2, name: "November 2026" })).toBeInTheDocument();
    await expect.element(day("Tuesday, November 10, 2026, busy")).toBeInTheDocument();
    await expect.element(day("Thursday, November 12, 2026, busy")).toBeInTheDocument();
    await expect.element(day("Wednesday, November 11, 2026")).toBeInTheDocument();

    const requested = new URL(String(fetchMock.mock.calls[0][0]), location.href);
    expect(requested.searchParams.get("start")).toBe("2026-10-25T00:00:00.000Z");
    expect(requested.searchParams.get("end")).toBe("2026-12-07T23:59:59.999Z");
    expect(document.title).toBe("Thomas' schedule | Thomas@Uchuu");
  });

  it("marks a busy day of the neighbouring month like any other busy day", async () => {
    const december = { start: "2026-12-02T09:00:00.000Z", end: "2026-12-02T10:00:00.000Z", allDay: false };
    stubCalendarApi(() => Response.json({ slots: [...slots, december], today: "2026-11-10" }));
    render(CalendarPage);

    // The November grid ends with 1 to 5 December.
    const busy = day("Wednesday, December 2, 2026, busy");
    await expect.element(busy).toHaveClass("day-busy");
    expect(busy.element().querySelector(".busy-dot")).not.toBeNull();
    const free = page.getByRole("button", { name: "Thursday, December 3, 2026", exact: true });
    await expect.element(free).not.toHaveClass("day-busy");
  });

  it("shows a day's busy times in the sidebar, or that it has none", async () => {
    stubCalendarApi(ok);
    render(CalendarPage);

    await expect.element(page.getByText("Select a day to view availability")).toBeInTheDocument();

    await day("Tuesday, November 10, 2026, busy").click();
    const sidebar = page.getByRole("complementary");
    await expect.element(sidebar.getByRole("heading", { name: "Tuesday, November 10, 2026" })).toBeInTheDocument();
    await expect.element(sidebar.getByText("9:00 AM – 10:00 AM")).toBeInTheDocument();
    await expect.element(sidebar.getByText("Busy")).toBeInTheDocument();

    await day("Thursday, November 12, 2026, busy").click();
    await expect.element(sidebar.getByText("All day")).toBeInTheDocument();

    await day("Wednesday, November 11, 2026").click();
    await expect.element(sidebar.getByText("No busy times on this day.")).toBeInTheDocument();
  });

  it("switches time zone through the URL and moves the slots with it", async () => {
    stubCalendarApi(ok);
    render(CalendarPage);

    await expect.element(day("Sunday, November 15, 2026, busy")).toBeInTheDocument();
    await expect.element(day("Monday, November 16, 2026")).toBeInTheDocument();

    await page.getByRole("combobox").selectOptions("Tokyo");

    expect(goto).toHaveBeenCalledWith(
      "/calendar?month=2026-11&timezone=Asia%2FTokyo",
      expect.objectContaining({ replace: true, reset: false }),
    );
    expect(mockPage.url.searchParams.get("timezone")).toBe("Asia/Tokyo");
    await expect.element(day("Monday, November 16, 2026, busy")).toBeInTheDocument();
    await expect.element(day("Sunday, November 15, 2026")).toBeInTheDocument();

    await day("Monday, November 16, 2026, busy").click();
    await expect.element(page.getByRole("complementary").getByText("5:00 AM – 6:00 AM")).toBeInTheDocument();
  });

  it("moves between months through the URL", async () => {
    stubCalendarApi(ok);
    render(CalendarPage);

    await page.getByRole("button", { name: "Next month" }).click();

    expect(mockPage.url.searchParams.get("month")).toBe("2026-12");
    await expect.element(page.getByRole("heading", { level: 2, name: "December 2026" })).toBeInTheDocument();
  });

  it("greys out the days before today and marks today", async () => {
    stubCalendarApi(ok);
    render(CalendarPage);

    await expect.element(day("Monday, November 9, 2026")).toBeDisabled();
    await expect.element(day("Tuesday, November 10, 2026, busy")).toBeEnabled();
    await expect.element(day("Tuesday, November 10, 2026, busy")).toHaveAttribute("aria-current", "date");
  });

  it("stops at the current month and three months ahead", async () => {
    setMockUrl("/calendar?month=2027-01");
    stubCalendarApi(ok);
    render(CalendarPage);
    const previous = page.getByRole("button", { name: "Previous month" });
    const next = page.getByRole("button", { name: "Next month" });

    await next.click();
    await expect.element(page.getByRole("heading", { level: 2, name: "February 2027" })).toBeInTheDocument();
    await expect.element(next).toHaveAttribute("aria-disabled", "true");
    await expect.element(day("Wednesday, February 10, 2027")).toBeEnabled();
    await expect.element(day("Thursday, February 11, 2027")).toBeDisabled();
    (next.element() as HTMLButtonElement).click();
    expect(mockPage.url.searchParams.get("month")).toBe("2027-02");

    for (const month of ["January 2027", "December 2026", "November 2026"]) {
      await previous.click();
      await expect.element(page.getByRole("heading", { level: 2, name: month })).toBeInTheDocument();
    }
    await expect.element(previous).toHaveAttribute("aria-disabled", "true");
    await expect.element(next).toHaveAttribute("aria-disabled", "false");
  });

  it.each(["2026-10", "2020-01", "2027-03", "9999-12"])("opens the current month for a link to %s", async (month) => {
    setMockUrl(`/calendar?month=${month}`);
    const fetchMock = stubCalendarApi(ok);
    render(CalendarPage);

    await expect.element(page.getByRole("heading", { level: 2, name: "November 2026" })).toBeInTheDocument();
    await expect.element(day("Tuesday, November 10, 2026, busy")).toBeInTheDocument();
    expect(String(fetchMock.mock.calls[0][0])).toContain("start=2026-10-25");
  });

  it("follows the date of the answer when the page was left open overnight", async () => {
    stubCalendarApi(() => Response.json({ slots, today: "2026-11-11" }));
    render(CalendarPage);

    await expect.element(day("Tuesday, November 10, 2026")).toBeDisabled();
    await expect.element(day("Wednesday, November 11, 2026")).toHaveAttribute("aria-current", "date");
  });

  it("moves the months with the date of the answer, asking once for each", async () => {
    const fetchMock = stubCalendarApi(() => Response.json({ slots: [], today: "2026-12-01" }));
    render(CalendarPage);

    // Loaded in November, which has no days left to show.
    await expect.element(page.getByRole("heading", { level: 2, name: "December 2026" })).toBeInTheDocument();
    await expect.element(page.getByRole("button", { name: "Previous month" })).toHaveAttribute("aria-disabled", "true");
    await expect.element(day("Tuesday, December 1, 2026")).toHaveAttribute("aria-current", "date");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("never says a busy day of another month has no busy times", async () => {
    // Like the API, only the busy times of the dates asked for.
    const fetchMock = stubCalendarApi(ok);
    fetchMock.mockImplementation(async (input) => {
      const asked = new URL(String(input), location.href).searchParams.get("start") ?? "";
      return Response.json({ slots: slots.filter(({ end }) => end > asked), today: "2026-11-10" });
    });
    render(CalendarPage);
    const sidebar = page.getByRole("complementary");

    await day("Tuesday, November 10, 2026, busy").click();
    await expect.element(sidebar.getByText("9:00 AM – 10:00 AM")).toBeInTheDocument();
    await page.getByRole("button", { name: "Next month" }).click();

    await expect.element(day("Thursday, December 10, 2026")).toBeInTheDocument();
    await expect.element(sidebar.getByText("Select a day to view availability")).toBeInTheDocument();
  });

  it("opens the day in a drawer on a phone", async () => {
    await page.viewport(390, 844);
    stubCalendarApi(ok);
    render(CalendarPage);

    await day("Tuesday, November 10, 2026, busy").click();

    const drawer = page.getByRole("dialog", { name: "Availability for Tue, Nov 10" });
    await expect.element(drawer).toBeVisible();
    await expect.element(drawer.getByText("9:00 AM – 10:00 AM")).toBeInTheDocument();

    await drawer.getByRole("button", { name: "Close availability" }).click();
    await expect.element(drawer).not.toBeInTheDocument();
  });

  it("doesn't reopen a day's drawer when its month comes back", async () => {
    await page.viewport(390, 844);
    stubCalendarApi(ok);
    render(CalendarPage);
    await day("Tuesday, November 10, 2026, busy").click();
    await expect.element(page.getByRole("dialog")).toBeVisible();

    // The phone's Back and Forward buttons, which work while the drawer is open.
    setMockUrl("/calendar?month=2027-01&timezone=Europe/London");
    await expect.element(page.getByRole("heading", { level: 2, name: "January 2027" })).toBeInTheDocument();
    await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
    setMockUrl("/calendar?month=2026-11&timezone=Europe/London");

    await expect.element(day("Tuesday, November 10, 2026, busy")).toBeInTheDocument();
    await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
  });

  it("shows the error state with the server's reason and can retry", async () => {
    const fetchMock = stubCalendarApi(() =>
      Response.json({ error: "Calendar service is not configured" }, { status: 503 }),
    );
    render(CalendarPage);

    const alert = page.getByRole("alert");
    await expect.element(alert.getByText("Could not load the calendar.")).toBeInTheDocument();
    await expect.element(alert.getByText("Calendar service is not configured")).toBeInTheDocument();

    fetchMock.mockImplementation(async () => ok());
    await alert.getByRole("button", { name: "Try again" }).click();
    await expect.element(day("Tuesday, November 10, 2026, busy")).toBeInTheDocument();
  });

  it("shows no days, so none look free, when the calendar is unavailable", async () => {
    const error = "The calendar is unavailable right now. Please try again in a minute.";
    stubCalendarApi(() => Response.json({ error }, { status: 503 }));
    render(CalendarPage);

    await expect.element(page.getByRole("alert").getByText(error)).toBeInTheDocument();
    expect(document.querySelectorAll("button[data-day]")).toHaveLength(0);
  });

  describe("in Japanese", () => {
    it("uses the Japanese strings and dates", async () => {
      useLocale("ja");
      stubCalendarApi(ok);
      render(CalendarPage);

      await expect.element(page.getByRole("heading", { level: 1, name: "トーマスの予定" })).toBeInTheDocument();
      await expect.element(page.getByRole("heading", { level: 2, name: "2026年11月" })).toBeInTheDocument();
      await expect.element(page.getByText("日", { exact: true })).toBeInTheDocument();
      await expect.element(page.getByRole("option", { name: "東京" })).toBeInTheDocument();
      await expect.element(page.getByText("日付を選ぶと、空き状況を確認できます")).toBeInTheDocument();

      await day("2026年11月10日火曜日、予定あり").click();
      const sidebar = page.getByRole("complementary");
      await expect.element(sidebar.getByText("予定あり")).toBeInTheDocument();
      await expect.element(sidebar.getByText("9:00 – 10:00")).toBeInTheDocument();

      await day("2026年11月11日水曜日").click();
      await expect.element(sidebar.getByText("この日は予定がありません。")).toBeInTheDocument();
      expect(document.title).toBe("トーマスの予定 | トーマス@宇宙");
    });

    it("shows the error state in Japanese", async () => {
      useLocale("ja");
      stubCalendarApi(() => Response.json({ error: "Calendar service timed out" }, { status: 504 }));
      render(CalendarPage);

      await expect.element(page.getByRole("alert").getByText("カレンダーを読み込めませんでした。")).toBeInTheDocument();
      await expect.element(page.getByRole("button", { name: "もう一度試す" })).toBeInTheDocument();
    });
  });
});
