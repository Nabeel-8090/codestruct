import { createHmac, timingSafeEqual } from 'node:crypto';

const DEFAULT_QUOTA = {
  windowMs: 60_000,
  maxRequests: 100,
  burstAllowance: 20
};

const DEFAULT_DISPATCH_OPTIONS = {
  maxAttempts: 4,
  baseRetryDelayMs: 500,
  maxRetryDelayMs: 30_000,
  signatureToleranceSec: 300
};

export function signWebhookPayload(secret, payload, timestampSec) {
  const serialized = typeof payload === 'string' ? payload : JSON.stringify(payload);
  const signedContent = `${timestampSec}.${serialized}`;
  const digest = createHmac('sha256', secret).update(signedContent).digest('hex');
  return {
    header: `t=${timestampSec},v1=${digest}`,
    signature: digest,
    timestampSec,
    body: serialized
  };
}

export function verifyWebhookSignature(secret, payload, header, nowSec, toleranceSec = 300) {
  if (!header || typeof header !== 'string') return false;
  const parts = Object.fromEntries(
    header.split(',').map((segment) => {
      const idx = segment.indexOf('=');
      return idx === -1 ? [segment.trim(), ''] : [segment.slice(0, idx).trim(), segment.slice(idx + 1).trim()];
    })
  );
  const ts = Number(parts.t);
  const providedHex = parts.v1;
  if (!Number.isFinite(ts) || !providedHex) return false;
  if (Math.abs(nowSec - ts) > toleranceSec) return false;

  const expected = signWebhookPayload(secret, payload, ts).signature;
  const providedBuf = Buffer.from(providedHex, 'hex');
  const expectedBuf = Buffer.from(expected, 'hex');
  if (providedBuf.length !== expectedBuf.length) return false;
  return timingSafeEqual(providedBuf, expectedBuf);
}

export class SlidingWindowRateLimiter {
  constructor(defaultQuota = {}, clock = () => Date.now()) {
    this.defaultQuota = { ...DEFAULT_QUOTA, ...defaultQuota };
    this.clock = clock;
    this.tenantQuotas = new Map();
    this.tenantBuckets = new Map();
  }

  configureTenant(tenantId, quota) {
    this.tenantQuotas.set(tenantId, { ...this.defaultQuota, ...quota });
  }

  getQuota(tenantId) {
    return this.tenantQuotas.get(tenantId) || this.defaultQuota;
  }

  pruneBucket(bucket, cutoffMs) {
    while (bucket.timestamps.length > 0 && bucket.timestamps[0] <= cutoffMs) {
      bucket.timestamps.shift();
    }
  }

  getOrCreateBucket(tenantId, quota) {
    if (!this.tenantBuckets.has(tenantId)) {
      this.tenantBuckets.set(tenantId, {
        timestamps: [],
        burstRemaining: quota.burstAllowance
      });
    }
    return this.tenantBuckets.get(tenantId);
  }

  consume(tenantId, cost = 1) {
    const now = this.clock();
    const quota = this.getQuota(tenantId);
    const bucket = this.getOrCreateBucket(tenantId, quota);
    const cutoff = now - quota.windowMs;

    this.pruneBucket(bucket, cutoff);
    if (bucket.timestamps.length === 0) {
      bucket.burstRemaining = quota.burstAllowance;
    }

    const usedInWindow = bucket.timestamps.length;
    const regularHeadroom = Math.max(0, quota.maxRequests - usedInWindow);

    if (cost <= regularHeadroom) {
      for (let i = 0; i < cost; i++) bucket.timestamps.push(now);
      return this.buildDecision(true, now, quota, bucket, 0);
    }

    const burstNeeded = cost - regularHeadroom;
    if (burstNeeded <= bucket.burstRemaining) {
      for (let i = 0; i < regularHeadroom; i++) bucket.timestamps.push(now);
      bucket.burstRemaining -= burstNeeded;
      return this.buildDecision(true, now, quota, bucket, 0);
    }

    const oldest = bucket.timestamps[0] ?? now;
    const retryAfterMs = Math.max(1, oldest + quota.windowMs - now);
    return this.buildDecision(false, now, quota, bucket, retryAfterMs);
  }

  buildDecision(allowed, now, quota, bucket, retryAfterMs) {
    const remaining = Math.max(0, quota.maxRequests - bucket.timestamps.length);
    const oldest = bucket.timestamps[0];
    const resetAtMs = oldest !== undefined ? oldest + quota.windowMs : now + quota.windowMs;
    return {
      allowed,
      remaining,
      burstRemaining: bucket.burstRemaining,
      resetAtMs,
      retryAfterMs
    };
  }
}

function computeBackoffDelay(attempt, baseDelayMs, maxDelayMs) {
  const exponential = baseDelayMs * (2 ** Math.max(0, attempt - 1));
  return Math.min(maxDelayMs, exponential);
}

export class WebhookDispatcher {
  constructor(transport, rateLimiter, options = {}) {
    if (typeof transport !== 'function') {
      throw new Error('WebhookDispatcher requires a transport function');
    }
    this.transport = transport;
    this.rateLimiter = rateLimiter;
    this.options = { ...DEFAULT_DISPATCH_OPTIONS, ...options };
    this.clock = options.clock || (() => Date.now());
    this.subscriptions = new Map();
    this.queue = [];
    this.deadLetters = [];
    this.deliveredCount = 0;
  }

  registerEndpoint(endpoint) {
    this.subscriptions.set(endpoint.id, {
      id: endpoint.id,
      tenantId: endpoint.tenantId,
      url: endpoint.url,
      secret: endpoint.secret,
      enabled: endpoint.enabled !== false,
      events: new Set(endpoint.events || ['*'])
    });
  }

  enqueueEvent(tenantId, eventType, payload) {
    const now = this.clock();
    const queuedIds = [];

    for (const endpoint of this.subscriptions.values()) {
      if (!endpoint.enabled || endpoint.tenantId !== tenantId) continue;
      if (!endpoint.events.has('*') && !endpoint.events.has(eventType)) continue;

      const deliveryId = `${tenantId}:${endpoint.id}:${eventType}:${now}:${this.queue.length}`;
      this.queue.push({
        deliveryId,
        tenantId,
        endpointId: endpoint.id,
        url: endpoint.url,
        secret: endpoint.secret,
        eventType,
        payload,
        attempts: 0,
        nextAttemptAtMs: now,
        lastError: null
      });
      queuedIds.push(deliveryId);
    }

    return queuedIds;
  }

  async dispatchPending() {
    const now = this.clock();
    const results = [];
    const remainingQueue = [];

    for (const job of this.queue) {
      if (job.nextAttemptAtMs > now) {
        remainingQueue.push(job);
        continue;
      }

      const rateDecision = this.rateLimiter.consume(job.tenantId, 1);
      if (!rateDecision.allowed) {
        job.nextAttemptAtMs = now + rateDecision.retryAfterMs;
        remainingQueue.push(job);
        results.push({ deliveryId: job.deliveryId, status: 'throttled', retryAtMs: job.nextAttemptAtMs });
        continue;
      }

      const outcome = await this.attemptDelivery(job, now);
      if (outcome.status === 'retry') {
        remainingQueue.push(job);
      }
      results.push(outcome);
    }

    this.queue = remainingQueue;
    return results;
  }

  async attemptDelivery(job, now) {
    job.attempts += 1;
    const timestampSec = Math.floor(now / 1000);
    const signed = signWebhookPayload(job.secret, job.payload, timestampSec);

    try {
      const response = await this.transport({
        deliveryId: job.deliveryId,
        url: job.url,
        headers: {
          'content-type': 'application/json',
          'x-webhook-signature': signed.header,
          'x-webhook-event': job.eventType,
          'x-delivery-attempt': String(job.attempts)
        },
        body: signed.body
      });

      if (response && response.status >= 200 && response.status < 300) {
        this.deliveredCount += 1;
        return { deliveryId: job.deliveryId, status: 'delivered', attempts: job.attempts };
      }

      const statusCode = response ? response.status : 0;
      return this.handleFailure(job, now, `HTTP_${statusCode}`);
    } catch (err) {
      return this.handleFailure(job, now, err && err.message ? err.message : 'TRANSPORT_ERROR');
    }
  }

  handleFailure(job, now, errorMessage) {
    job.lastError = errorMessage;
    if (job.attempts >= this.options.maxAttempts) {
      this.deadLetters.push({
        ...job,
        deadLetteredAtMs: now
      });
      return { deliveryId: job.deliveryId, status: 'dead_lettered', attempts: job.attempts, error: errorMessage };
    }

    const delay = computeBackoffDelay(
      job.attempts,
      this.options.baseRetryDelayMs,
      this.options.maxRetryDelayMs
    );
    job.nextAttemptAtMs = now + delay;
    return { deliveryId: job.deliveryId, status: 'retry', attempts: job.attempts, retryAtMs: job.nextAttemptAtMs };
  }

  replayDeadLetters(tenantId = null) {
    const now = this.clock();
    const replayed = [];
    const kept = [];

    for (const item of this.deadLetters) {
      if (tenantId && item.tenantId !== tenantId) {
        kept.push(item);
        continue;
      }
      this.queue.push({
        ...item,
        attempts: 0,
        nextAttemptAtMs: now,
        lastError: null
      });
      replayed.push(item.deliveryId);
    }

    this.deadLetters = kept;
    return replayed;
  }

  getMetrics() {
    return {
      queuedCount: this.queue.length,
      deadLetterCount: this.deadLetters.length,
      deliveredCount: this.deliveredCount,
      endpointCount: this.subscriptions.size
    };
  }
}
