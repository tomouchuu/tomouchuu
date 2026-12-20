interface RateLimitEntry {
  count: number;
  resetTime: number;
}

/**
 * Best-effort limit of 60 requests per minute per client IP. The counts live in
 * memory, so each Worker isolate keeps its own: a client spread over several
 * isolates can get more, and a cold start resets them.
 */
const store = new Map<string, RateLimitEntry>();

const WINDOW_MS = 60_000; // 1 minute
export const MAX_REQUESTS = 60;

export function rateLimit(key: string): { allowed: boolean; remaining: number; retryAfter?: number } {
  const now = Date.now();
  const entry = store.get(key);

  if (!entry || now > entry.resetTime) {
    store.set(key, { count: 1, resetTime: now + WINDOW_MS });
    return { allowed: true, remaining: MAX_REQUESTS - 1 };
  }

  if (entry.count >= MAX_REQUESTS) {
    return {
      allowed: false,
      remaining: 0,
      retryAfter: Math.ceil((entry.resetTime - now) / 1000)
    };
  }

  entry.count += 1;
  return { allowed: true, remaining: MAX_REQUESTS - entry.count };
}

/** Clears every count. Exported for tests. */
export const clearRateLimits = () => {
  store.clear();
};
