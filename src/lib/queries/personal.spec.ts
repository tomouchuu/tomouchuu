import { describe, it, expect, vi, beforeEach } from "vitest";
import { treaty } from "@elysiajs/eden";
import { fetchPersonalData } from "#lib/queries/personal.ts";

vi.mock("#lib/utils.ts", () => ({
  getBaseUrl: vi.fn(() => "http://localhost:3000/"),
}));

vi.mock("@elysiajs/eden", () => ({
  treaty: vi.fn(),
}));

const mockPersonalResponse = (response: unknown) => {
  vi.mocked(treaty).mockReturnValueOnce({
    api: { personal: { get: vi.fn().mockResolvedValue(response) } },
  } as any);
};

describe("fetchPersonalData", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns the personal data on success", async () => {
    mockPersonalResponse({
      data: { name: "Thomas Moore", status: "online", work: [] },
      error: null,
    });

    const result = await fetchPersonalData();

    expect(result.name).toBe("Thomas Moore");
  });

  it("rejects when the API returns an error", async () => {
    mockPersonalResponse({ data: null, error: { status: 500, value: "Lanyard down" } });

    await expect(fetchPersonalData()).rejects.toThrow("Could not load personal data");
  });
});
