import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { personal } from "./personal";

const lanyardBody = {
  success: true,
  data: {
    discord_user: { avatar: "abc123" },
    discord_status: "online",
    kv: { location: "Tokyo" },
  },
};

const jsonResponse = (body: unknown, init?: ResponseInit) =>
  new Response(JSON.stringify(body), {
    headers: { "content-type": "application/json" },
    ...init,
  });

const getPersonal = async () => {
  const response = await personal.handle(new Request("http://localhost/personal/"));
  expect(response.status).toBe(200);
  return response.json();
};

const expectProfileData = (body: Record<string, unknown>) => {
  expect(body.name).toBe("Thomas Moore");
  expect(body.contact).toEqual(expect.objectContaining({ github: "https://github.com/tomouchuu" }));
  expect(Array.isArray(body.work) && body.work.length).toBeGreaterThan(0);
};

describe("/personal", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns Lanyard-derived fields when Lanyard succeeds", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(lanyardBody));

    const body = await getPersonal();

    expect(fetchMock).toHaveBeenCalledWith("https://api.lanyard.rest/v1/users/105753535659921408", {
      signal: expect.any(AbortSignal), // the timeout
    });
    expectProfileData(body);
    expect(body.image).toBe("https://cdn.discordapp.com/avatars/105753535659921408/abc123.webp?size=256");
    expect(body.status).toBe("online");
    expect(body.location).toBe("Tokyo");
  });

  it("returns profile data when the Lanyard request fails", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("fetch failed"));

    const body = await getPersonal();

    expectProfileData(body);
    expect(body.image).toBeUndefined();
    expect(body.status).toBeUndefined();
    expect(body.location).toBeUndefined();
  });

  it("returns profile data when Lanyard responds with a non-OK status", async () => {
    fetchMock.mockResolvedValueOnce(new Response("rate limited", { status: 429 }));

    const body = await getPersonal();

    expectProfileData(body);
    expect(body.status).toBeUndefined();
    expect(body.location).toBeUndefined();
  });

  it("returns profile data when Lanyard responds with invalid JSON", async () => {
    fetchMock.mockResolvedValueOnce(new Response("<html>oops</html>", { status: 200 }));

    const body = await getPersonal();

    expectProfileData(body);
    expect(body.status).toBeUndefined();
  });

  it("returns profile data when Lanyard reports success: false", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ success: false, error: { code: "user_not_monitored", message: "User is not being monitored by Lanyard" } }, { status: 200 }),
    );

    const body = await getPersonal();

    expectProfileData(body);
    expect(body.image).toBeUndefined();
    expect(body.status).toBeUndefined();
    expect(body.location).toBeUndefined();
  });

  it("omits only the missing fields when discord_user and kv.location are absent", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ success: true, data: { discord_status: "idle", kv: {} } }),
    );

    const body = await getPersonal();

    expectProfileData(body);
    expect(body.image).toBeUndefined();
    expect(body.location).toBeUndefined();
    expect(body.status).toBe("idle");
  });
});
