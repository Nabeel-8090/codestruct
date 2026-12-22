export interface BucketState {
  tokens: number;
  lastRefillMs: number;
}

const DEFAULT_CAPACITY = 60;
const DEFAULT_REFILL_PER_SEC = 1;

export function createBucketMap(): Map<string, BucketState> {
  return new Map<string, BucketState>();
}

export function refillBucket(
  state: BucketState,
  nowMs: number,
  capacity: number = DEFAULT_CAPACITY,
  refillPerSec: number = DEFAULT_REFILL_PER_SEC,
): BucketState {
  const elapsedSec = Math.max(0, (nowMs - state.lastRefillMs) / 1000);
  const replenished = Math.min(capacity, state.tokens + elapsedSec * refillPerSec);
  return {
    tokens: replenished,
    lastRefillMs: Math.max(nowMs, state.lastRefillMs),
  };
}

export function consumeToken(
  buckets: Map<string, BucketState>,
  clientKey: string,
  nowMs: number,
  cost: number = 1,
): boolean {
  if (!clientKey || cost <= 0) return false;
  const existing = buckets.get(clientKey) ?? {
    tokens: DEFAULT_CAPACITY,
    lastRefillMs: nowMs,
  };
  const updated = refillBucket(existing, nowMs);
  if (updated.tokens < cost) {
    buckets.set(clientKey, updated);
    return false;
  }
  buckets.set(clientKey, {
    tokens: updated.tokens - cost,
    lastRefillMs: updated.lastRefillMs,
  });
  return true;
}

export function pruneStaleBuckets(
  buckets: Map<string, BucketState>,
  nowMs: number,
  maxIdleMs: number,
): number {
  let removed = 0;
  for (const [key, state] of buckets.entries()) {
    if (nowMs - state.lastRefillMs > maxIdleMs) {
      buckets.delete(key);
      removed += 1;
    }
  }
  return removed;
}
