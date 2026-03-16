import { H3Event } from 'h3';

// IP-based rate limiter to protect against brute-force and abuse.
// Consider replacing the in-memory store with Redis in a distributed production environment.
const rateLimitMap = new Map<string, { count: number, lastReset: number }>();

const WINDOW_MS = 60 * 1000; // 1-minute sliding window
const MAX_REQUESTS = 10;     // Max requests allowed per window

export const checkRateLimit = (event: H3Event) => {
  const ip = getRequestHeader(event, 'x-forwarded-for') || getRequestIP(event) || 'unknown';

  const now = Date.now();
  const record = rateLimitMap.get(ip);

  if (!record) {
    rateLimitMap.set(ip, { count: 1, lastReset: now });
    return;
  }

  // Reset the counter when the time window has elapsed.
  if (now - record.lastReset > WINDOW_MS) {
    record.count = 1;
    record.lastReset = now;
  } else {
    record.count++;

    if (record.count > MAX_REQUESTS) {
      console.warn(`[Security] Rate limit exceeded for IP: ${ip}`);

      throw createError({
        statusCode: 429,
        message: "Too many requests. Please wait a moment before trying again."
      });
    }
  }
};