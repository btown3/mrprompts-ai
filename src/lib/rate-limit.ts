// Counts requests in this server's memory. Vercel can run several servers at once and
// each keeps its own count, so this slows abuse down but is not a hard cap. The hard cap
// is a rate limit rule in the Vercel Firewall for the same paths.

type Window = { count: number; resetAt: number };

const windows = new Map<string, Window>();
const MAX_KEYS = 10_000;

/** Records one use of `key`. Returns 0 if it is allowed, or the seconds to wait. */
export function hit(
  key: string,
  limit: number,
  windowMs: number,
  now = Date.now()
): number {
  if (windows.size >= MAX_KEYS) {
    for (const [k, w] of windows) if (w.resetAt <= now) windows.delete(k);
    // Still full of live entries: drop the oldest so memory cannot grow without end.
    while (windows.size >= MAX_KEYS) {
      windows.delete(windows.keys().next().value as string);
    }
  }

  const current = windows.get(key);
  if (!current || current.resetAt <= now) {
    windows.set(key, { count: 1, resetAt: now + windowMs });
    return 0;
  }
  if (current.count >= limit) return Math.ceil((current.resetAt - now) / 1000);
  current.count += 1;
  return 0;
}
