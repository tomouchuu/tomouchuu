import { afterEach, describe, expect, it, vi } from "@effect/vitest";
import * as Effect from "effect/Effect";
import * as Exit from "effect/Exit";
import * as Fiber from "effect/Fiber";
import { TestClock } from "effect/testing";
import {
  CalDavAuthError,
  CalDavBadResponseError,
  CalDavLimitError,
  CalDavNetworkError,
  CalDavTimeoutError,
  clearDavRequestCount,
  davRequest,
  MAX_REQUESTS_PER_MINUTE,
  toHttpError,
  type CalDavError
} from "./dav-request";

const request = {
  url: "https://caldav.example.test/dav/calendars/user/me/default/",
  method: "REPORT",
  auth: "Basic dGVzdDp0ZXN0",
  body: "<C:calendar-query/>"
} as const;

type FetchStep = number | "network-error" | "hang";

/**
 * Stubs global fetch with one scripted outcome per call: an HTTP status, a
 * rejected fetch, or a request that only settles when its signal aborts.
 */
const scriptFetch = (...steps: FetchStep[]) => {
  const signals: AbortSignal[] = [];
  const fetchMock = vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
    const signal = init?.signal ?? undefined;
    if (signal) signals.push(signal);
    const step = steps.shift();
    if (step === undefined) throw new Error("fetch called more times than scripted");
    if (step === "network-error") throw new TypeError("fetch failed");
    if (step === "hang") {
      return new Promise<Response>((_resolve, reject) => {
        signal?.addEventListener("abort", () => reject(signal.reason), { once: true });
      });
    }
    return new Response(step < 300 ? "<multistatus/>" : "nope", { status: step });
  });
  vi.stubGlobal("fetch", fetchMock);
  return { fetchMock, signals };
};

/** Lets pending promise callbacks (the mocked fetch) run before moving the clock. */
const settle = Effect.promise(() => new Promise<void>((resolve) => setTimeout(resolve, 0)));

const advance = (millis: number) =>
  Effect.gen(function* () {
    yield* settle;
    yield* TestClock.adjust(millis);
    yield* settle;
  });

const expectFailure = (exit: Exit.Exit<string, CalDavError>): CalDavError => {
  expect(Exit.isFailure(exit), "expected the request to fail").toBe(true);
  const error = Exit.findErrorOption(exit);
  expect(error._tag === "Some", "expected a typed failure, not a defect").toBe(true);
  return (error as { value: CalDavError }).value;
};

afterEach(() => {
  vi.unstubAllGlobals();
  clearDavRequestCount();
});

describe("davRequest", () => {
  it.effect("returns the body and sends auth, depth and an abort signal", () =>
    Effect.gen(function* () {
      const { fetchMock, signals } = scriptFetch(207);

      const body = yield* davRequest(request);

      expect(body).toBe("<multistatus/>");
      expect(fetchMock.mock.calls.length).toBe(1);
      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe(request.url);
      expect(init?.method).toBe("REPORT");
      expect(init?.body).toBe(request.body);
      expect(init?.headers).toStrictEqual({
        Authorization: request.auth,
        "Content-Type": "application/xml; charset=utf-8",
        Depth: "1"
      });
      expect(signals.length).toBe(1);
      expect(signals[0].aborted).toBe(false);
    })
  );

  it.effect("times out after 8 seconds and aborts the in-flight fetch", () =>
    Effect.gen(function* () {
      const { fetchMock, signals } = scriptFetch("hang");

      const fiber = yield* Effect.forkChild(Effect.exit(davRequest(request)));
      yield* advance(7_999);
      expect(signals[0].aborted, "must not abort before the timeout").toBe(false);
      expect(fiber.pollUnsafe()).toBeUndefined();

      yield* advance(1);
      const error = expectFailure(yield* Fiber.join(fiber));

      expect(error).toBeInstanceOf(CalDavTimeoutError);
      expect(signals[0].aborted, "the fetch signal should be aborted").toBe(true);
      expect(fetchMock.mock.calls.length, "timeouts are not retried").toBe(1);
    })
  );

  it.effect("timeout also bounds slow retries", () =>
    Effect.gen(function* () {
      const { fetchMock, signals } = scriptFetch(503, "hang");

      const fiber = yield* Effect.forkChild(Effect.exit(davRequest(request)));
      yield* advance(200); // first backoff, then the retry hangs
      expect(fetchMock.mock.calls.length).toBe(2);
      yield* advance(7_800);

      const error = expectFailure(yield* Fiber.join(fiber));
      expect(error).toBeInstanceOf(CalDavTimeoutError);
      expect(signals[1].aborted).toBe(true);
    })
  );

  for (const [label, first] of [
    ["503", 503],
    ["500", 500],
    ["429", 429],
    ["a network error", "network-error"]
  ] as const) {
    it.effect(`retries ${label} with exponential backoff and then succeeds`, () =>
      Effect.gen(function* () {
        const { fetchMock } = scriptFetch(first, first, 207);

        const fiber = yield* Effect.forkChild(davRequest(request));
        yield* advance(0);
        expect(fetchMock.mock.calls.length).toBe(1);

        yield* advance(199);
        expect(fetchMock.mock.calls.length, "first retry waits 200ms").toBe(1);
        yield* advance(1);
        expect(fetchMock.mock.calls.length).toBe(2);

        yield* advance(399);
        expect(fetchMock.mock.calls.length, "second retry waits 400ms").toBe(2);
        yield* advance(1);
        expect(fetchMock.mock.calls.length).toBe(3);

        expect(yield* Fiber.join(fiber)).toBe("<multistatus/>");
      })
    );
  }

  it.effect("gives up after 2 retries and returns the last error", () =>
    Effect.gen(function* () {
      const { fetchMock } = scriptFetch(502, 503, 500);

      const fiber = yield* Effect.forkChild(Effect.exit(davRequest(request)));
      yield* advance(200);
      yield* advance(400);
      yield* advance(800);

      const error = expectFailure(yield* Fiber.join(fiber));
      expect(error).toBeInstanceOf(CalDavBadResponseError);
      expect((error as CalDavBadResponseError).status).toBe(500);
      expect(fetchMock.mock.calls.length).toBe(3);
    })
  );

  it.effect("gives up on repeated network errors with CalDavNetworkError", () =>
    Effect.gen(function* () {
      const { fetchMock } = scriptFetch("network-error", "network-error", "network-error");

      const fiber = yield* Effect.forkChild(Effect.exit(davRequest(request)));
      yield* advance(200);
      yield* advance(400);

      const error = expectFailure(yield* Fiber.join(fiber));
      expect(error).toBeInstanceOf(CalDavNetworkError);
      expect(fetchMock.mock.calls.length).toBe(3);
    })
  );

  for (const status of [401, 403]) {
    it.effect(`does not retry ${status}; fails with CalDavAuthError`, () =>
      Effect.gen(function* () {
        const { fetchMock } = scriptFetch(status, 207);

        const fiber = yield* Effect.forkChild(Effect.exit(davRequest(request)));
        yield* advance(5_000);

        const error = expectFailure(yield* Fiber.join(fiber));
        expect(error).toBeInstanceOf(CalDavAuthError);
        expect((error as CalDavAuthError).status).toBe(status);
        expect(fetchMock.mock.calls.length).toBe(1);
      })
    );
  }

  it.effect("counts retries, and sends nothing once the minute's requests are used up", () =>
    Effect.gen(function* () {
      const { fetchMock } = scriptFetch(...Array.from({ length: MAX_REQUESTS_PER_MINUTE - 1 }, () => 207), 503, 207);
      for (let i = 1; i < MAX_REQUESTS_PER_MINUTE; i++) yield* davRequest(request);

      const fiber = yield* Effect.forkChild(Effect.exit(davRequest(request)));
      yield* advance(5_000);

      expect(expectFailure(yield* Fiber.join(fiber))).toBeInstanceOf(CalDavLimitError);
      expect(fetchMock.mock.calls.length).toBe(MAX_REQUESTS_PER_MINUTE);
    })
  );

  it.effect("does not retry 404; fails with CalDavBadResponseError", () =>
    Effect.gen(function* () {
      const { fetchMock } = scriptFetch(404, 207);

      const fiber = yield* Effect.forkChild(Effect.exit(davRequest(request)));
      yield* advance(5_000);

      const error = expectFailure(yield* Fiber.join(fiber));
      expect(error).toBeInstanceOf(CalDavBadResponseError);
      expect((error as CalDavBadResponseError).status).toBe(404);
      expect(fetchMock.mock.calls.length).toBe(1);
    })
  );
});

describe("toHttpError", () => {
  const base = { method: "REPORT", url: request.url };

  it("maps each CalDAV error to a clear HTTP status", () => {
    expect(toHttpError(new CalDavAuthError({ ...base, status: 401 }))).toStrictEqual({
      status: 503,
      message: "Calendar service credentials were rejected"
    });
    expect(toHttpError(new CalDavLimitError(base))).toStrictEqual({
      status: 503,
      message: "The calendar is unavailable right now. Please try again in a minute."
    });
    expect(toHttpError(new CalDavTimeoutError(base))).toStrictEqual({
      status: 504,
      message: "Calendar service timed out"
    });
    expect(toHttpError(new CalDavNetworkError({ ...base, cause: "x" }))).toStrictEqual({
      status: 502,
      message: "Could not reach calendar service"
    });
    expect(
      toHttpError(new CalDavBadResponseError({ ...base, status: 500, reason: "500" })),
    ).toStrictEqual({ status: 502, message: "Calendar service returned an unexpected response" });
  });
});
