import { afterEach, describe, expect, it, vi } from "vitest";
import { app } from "#lib/server/api.ts";
import { clearListenBrainzCache } from "./listenbrainz";

describe("API server", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    clearListenBrainzCache();
  });

  it("handles a request without compiling routes at request time", async () => {
    // Build the request and response before stubbing `Function`: Node lazily
    // loads its bundled undici on first `Request` access, and undici reads
    // `Function.prototype`.
    const request = new Request("http://localhost/api/listenbrainz/latest");
    const listens = new Response(JSON.stringify({ payload: { count: 0, listens: [] } }));
    const fetchMock = vi.fn<typeof fetch>().mockImplementation(async () => listens.clone());
    vi.stubGlobal("fetch", fetchMock);

    vi.stubGlobal("Function", () => {
      throw new EvalError("Code generation from strings disallowed for this context");
    });

    const response = await app.handle(request);

    expect(response.status, await response.text()).toBe(404);
  });
});
