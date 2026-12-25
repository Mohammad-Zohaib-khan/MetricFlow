import redis from '@/lib/redis';

const WINDOW_SECONDS = 15 * 60;
const LIMIT = 5;

const attempts = new Map<string, { count: number; expiresAt: number }>();

function getMemoryAttempt(key: string) {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || entry.expiresAt <= now) {
    attempts.delete(key);
    return null;
  }
  return entry;
}

export async function isLoginBlocked(identifier: string): Promise<boolean> {
  if (redis.enabled) {
    const count = await redis.client.get(`login-attempt:${identifier}`);
    return typeof count === 'number' && count >= LIMIT;
  }
  const entry = getMemoryAttempt(identifier);
  return !!entry && entry.count >= LIMIT;
}

export async function recordFailedLogin(identifier: string): Promise<number> {
  if (redis.enabled) {
    await redis.client.rateLimit(`login-attempt:${identifier}`, LIMIT, WINDOW_SECONDS);
    return 0;
  }
  const now = Date.now();
  const entry = getMemoryAttempt(identifier);
  const next = entry
    ? { count: entry.count + 1, expiresAt: entry.expiresAt }
    : { count: 1, expiresAt: now + WINDOW_SECONDS * 1000 };
  attempts.set(identifier, next);
  return next.count;
}

export async function clearLoginAttempts(identifier: string): Promise<void> {
  if (redis.enabled) {
    await redis.client.del(`login-attempt:${identifier}`);
  } else {
    attempts.delete(identifier);
  }
}
