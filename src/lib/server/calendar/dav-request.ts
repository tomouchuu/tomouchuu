// Import Effect modules by subpath, not from the 'effect' barrel: the Worker
// bundle step doesn't tree-shake the barrel (it adds ~109 KiB gzip vs ~27).
import * as Data from "effect/Data";
import * as Effect from "effect/Effect";
import * as Schedule from "effect/Schedule";

/** Total time budget for one CalDAV request, retries and backoff included. */
export const REQUEST_TIMEOUT = "8 seconds";
/** Retries after the first attempt, for transient failures only. */
export const MAX_RETRIES = 2;
/** First backoff delay; doubles on each retry (200 ms, then 400 ms). */
export const RETRY_BASE_DELAY = "200 millis";
/**
 * CalDAV requests an isolate sends in any 60 seconds, retries included. Enough for ten visitors
 * arriving together before anything is cached, at up to three requests each. The count lives in
 * memory, so every Worker isolate has its own: it is not a total for the whole site.
 */
export const MAX_REQUESTS_PER_MINUTE = 30;

/** When each request of the last minute was sent. */
let sent: number[] = [];

/** Counts a request about to be sent, or returns `false` when the minute's are used up. */
const countRequest = (): boolean => {
  const now = Date.now();
  sent = sent.filter((time) => now - time < 60_000);
  if (sent.length >= MAX_REQUESTS_PER_MINUTE) return false;
  sent.push(now);
  return true;
};

/** Forgets the requests sent so far. Exported for tests. */
export const clearDavRequestCount = () => {
  sent = [];
};

export class CalDavTimeoutError extends Data.TaggedError("CalDavTimeoutError")<{
  readonly method: string;
  readonly url: string;
}> {}

/** Fastmail rejected the credentials (401/403). Never retried. */
export class CalDavAuthError extends Data.TaggedError("CalDavAuthError")<{
  readonly method: string;
  readonly url: string;
  readonly status: number;
}> {}

/** fetch itself failed (DNS, connection reset, TLS...). Retried. */
export class CalDavNetworkError extends Data.TaggedError("CalDavNetworkError")<{
  readonly method: string;
  readonly url: string;
  readonly cause: unknown;
}> {}

/**
 * Fastmail answered, but not with something usable: a non-2xx status other
 * than 401/403, or a body we could not make sense of. Retried only for 429
 * and 5xx statuses.
 */
export class CalDavBadResponseError extends Data.TaggedError("CalDavBadResponseError")<{
  readonly method: string;
  readonly url: string;
  readonly status?: number;
  readonly reason: string;
}> {}

/** Not sent: this isolate has used up its requests for the minute. Never retried. */
export class CalDavLimitError extends Data.TaggedError("CalDavLimitError")<{
  readonly method: string;
  readonly url: string;
}> {}

export type CalDavError =
  | CalDavLimitError
  | CalDavTimeoutError
  | CalDavAuthError
  | CalDavNetworkError
  | CalDavBadResponseError;

export interface DavRequest {
  readonly url: string;
  readonly method: "PROPFIND" | "REPORT";
  readonly auth: string;
  readonly body?: string;
}

export const isTransient = (error: CalDavError): boolean => {
  switch (error._tag) {
    case "CalDavNetworkError":
      return true;
    case "CalDavBadResponseError":
      return error.status !== undefined && (error.status === 429 || error.status >= 500);
    default:
      return false;
  }
};

type AttemptResult =
  | { readonly ok: true; readonly text: string }
  | { readonly ok: false; readonly status: number; readonly statusText: string };

const send = ({ url, method, auth, body }: DavRequest) =>
  Effect.tryPromise({
    // Declaring `signal` makes Effect abort it when the fiber is interrupted,
    // so a timeout really cancels the subrequest (and its body read).
    try: async (signal): Promise<AttemptResult> => {
      const response = await fetch(url, {
        method,
        headers: {
          Authorization: auth,
          "Content-Type": "application/xml; charset=utf-8",
          Depth: "1"
        },
        body,
        signal
      });
      if (!response.ok) {
        await response.body?.cancel();
        return { ok: false, status: response.status, statusText: response.statusText };
      }
      return { ok: true, text: await response.text() };
    },
    catch: (cause) => new CalDavNetworkError({ method, url, cause })
  }).pipe(
    Effect.flatMap((result): Effect.Effect<string, CalDavAuthError | CalDavBadResponseError> => {
      if (result.ok) return Effect.succeed(result.text);
      if (result.status === 401 || result.status === 403) {
        return Effect.fail(new CalDavAuthError({ method, url, status: result.status }));
      }
      return Effect.fail(
        new CalDavBadResponseError({
          method,
          url,
          status: result.status,
          reason: `${result.status} ${result.statusText}`.trim()
        })
      );
    })
  );

const attempt = (request: DavRequest): Effect.Effect<string, CalDavError> =>
  Effect.suspend((): Effect.Effect<string, CalDavError> =>
    countRequest() ? send(request) : Effect.fail(new CalDavLimitError({ method: request.method, url: request.url }))
  );

/**
 * One CalDAV request: retries transient failures with exponential backoff and
 * gives up (aborting the in-flight fetch) once the overall timeout elapses.
 */
export const davRequest = (request: DavRequest): Effect.Effect<string, CalDavError> =>
  attempt(request).pipe(
    Effect.retry({
      schedule: Schedule.exponential(RETRY_BASE_DELAY),
      times: MAX_RETRIES,
      while: isTransient
    }),
    Effect.timeout(REQUEST_TIMEOUT),
    Effect.catchTag("TimeoutError", () =>
      Effect.fail(new CalDavTimeoutError({ method: request.method, url: request.url }))
    )
  );

export interface CalDavHttpError {
  readonly status: number;
  readonly message: string;
}

/** Maps a CalDAV failure to the status and message the API route returns. */
export const toHttpError = (error: CalDavError): CalDavHttpError => {
  switch (error._tag) {
    case "CalDavLimitError":
      return { status: 503, message: "The calendar is unavailable right now. Please try again in a minute." };
    case "CalDavAuthError":
      return { status: 503, message: "Calendar service credentials were rejected" };
    case "CalDavTimeoutError":
      return { status: 504, message: "Calendar service timed out" };
    case "CalDavNetworkError":
      return { status: 502, message: "Could not reach calendar service" };
    case "CalDavBadResponseError":
      return { status: 502, message: "Calendar service returned an unexpected response" };
    default:
      return error satisfies never;
  }
};

/** An unknown error's name. Its message may quote calendar data, so it must not be logged. */
export const errorName = (error: unknown): string => (error instanceof Error ? error.name : typeof error);

/** Fastmail's CalDAV paths contain the account's email address (`/user/<address>/`). */
const hideAccount = (text: string) => text.replace(/(\/user\/)[^/\s]+/g, "$1…");

/** Log-safe summary of a CalDAV failure (no credentials or account name). */
export const describeError = (error: CalDavError): Record<string, unknown> => {
  const { _tag, method } = error;
  const url = hideAccount(error.url);
  switch (error._tag) {
    case "CalDavAuthError":
      return { _tag, method, url, status: error.status };
    case "CalDavBadResponseError":
      return { _tag, method, url, status: error.status, reason: error.reason };
    case "CalDavNetworkError":
      return { _tag, method, url, cause: hideAccount(String(error.cause)) };
    default:
      return { _tag, method, url };
  }
};
