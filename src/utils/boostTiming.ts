const minDelay = 5_000;
const maxDelay = 15 * 60_000;

export function nextBoostRefresh(expiresAt: string, now: number): number {
  const remaining = Date.parse(expiresAt) - now;
  if (!Number.isFinite(remaining)) return maxDelay;
  // Give the server a moment to expire the receipt and avoid tight retries on clock skew.
  return Math.min(maxDelay, Math.max(minDelay, Math.ceil(remaining) + 500));
}
