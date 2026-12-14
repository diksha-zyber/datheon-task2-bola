
type RateLimitEntry = {
  attempts: number[];
};

const attemptsByKey = new Map<string, RateLimitEntry>();

const WINDOW_MS = 60 * 1000;
const MAX_ATTEMPTS = 5;

export function checkRateLimit(
  key: string,
  now: number = Date.now()
): {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
} {
  const existing = attemptsByKey.get(key);

  // Keep only attempts within the last 60 seconds.
  const recentAttempts = (existing?.attempts ?? []).filter(
    (timestamp) => now - timestamp < WINDOW_MS
  );

  if (recentAttempts.length >= MAX_ATTEMPTS) {
    attemptsByKey.set(key, { attempts: recentAttempts });

    const retryAfterMs =
      recentAttempts[0] + WINDOW_MS - now;

    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(
        1,
        Math.ceil(retryAfterMs / 1000)
      ),
    };
  }

  recentAttempts.push(now);

  attemptsByKey.set(key, {
    attempts: recentAttempts,
  });

  return {
    allowed: true,
    remaining: MAX_ATTEMPTS - recentAttempts.length,
    retryAfterSeconds: 0,
  };
}

// Useful for isolated automated tests.
export function resetRateLimit(key?: string): void {
  if (key) {
    attemptsByKey.delete(key);
  } else {
    attemptsByKey.clear();
  }
}
