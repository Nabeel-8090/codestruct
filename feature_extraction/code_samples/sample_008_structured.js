const CIRCUIT_STATES = Object.freeze({
  CLOSED: 'CLOSED',
  OPEN: 'OPEN',
  HALF_OPEN: 'HALF_OPEN',
});

const DEFAULT_RETRY_STATUSES = new Set([408, 425, 429, 500, 502, 503, 504]);

export class CircuitOpenError extends Error {
  constructor(message, retryAt) {
    super(message);
    this.name = 'CircuitOpenError';
    this.retryAt = retryAt;
  }
}

function defaultSleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function computeBackoffDelay({
  attempt,
  baseDelayMs = 200,
  maxDelayMs = 10_000,
  jitterRatio = 0.25,
  randomFn = Math.random,
}) {
  const exponential = Math.min(maxDelayMs, baseDelayMs * 2 ** attempt);
  const spread = exponential * jitterRatio;
  const offset = (randomFn() * 2 - 1) * spread;
  return Math.max(0, Math.round(exponential + offset));
}

function parseRetryAfterMs(headers) {
  const raw = headers?.get ? headers.get('retry-after') : headers?.['retry-after'];
  if (!raw) {
    return null;
  }
  const seconds = Number(raw);
  if (Number.isFinite(seconds) && seconds >= 0) {
    return Math.round(seconds * 1000);
  }
  const timestamp = Date.parse(raw);
  if (Number.isFinite(timestamp)) {
    return Math.max(0, timestamp - Date.now());
  }
  return null;
}

export class CircuitBreaker {
  constructor({
    failureThreshold = 5,
    resetTimeoutMs = 30_000,
    halfOpenMaxCalls = 2,
    nowFn = Date.now,
  } = {}) {
    this.failureThreshold = failureThreshold;
    this.resetTimeoutMs = resetTimeoutMs;
    this.halfOpenMaxCalls = halfOpenMaxCalls;
    this.nowFn = nowFn;
    this.state = CIRCUIT_STATES.CLOSED;
    this.failureCount = 0;
    this.openedAt = 0;
    this.halfOpenCalls = 0;
    this.halfOpenSuccesses = 0;
  }

  evaluateState() {
    if (this.state === CIRCUIT_STATES.OPEN) {
      if (this.nowFn() - this.openedAt >= this.resetTimeoutMs) {
        this.state = CIRCUIT_STATES.HALF_OPEN;
        this.halfOpenCalls = 0;
        this.halfOpenSuccesses = 0;
      }
    }
    return this.state;
  }

  acquireSlot() {
    const current = this.evaluateState();
    if (current === CIRCUIT_STATES.OPEN) {
      throw new CircuitOpenError('Circuit breaker is open', this.openedAt + this.resetTimeoutMs);
    }
    if (current === CIRCUIT_STATES.HALF_OPEN) {
      if (this.halfOpenCalls >= this.halfOpenMaxCalls) {
        throw new CircuitOpenError('Half-open probe limit reached', this.nowFn() + 1000);
      }
      this.halfOpenCalls += 1;
    }
  }

  recordSuccess() {
    if (this.state === CIRCUIT_STATES.HALF_OPEN) {
      this.halfOpenSuccesses += 1;
      if (this.halfOpenSuccesses >= this.halfOpenMaxCalls) {
        this.transitionToClosed();
      }
      return;
    }
    this.failureCount = 0;
  }

  recordFailure() {
    if (this.state === CIRCUIT_STATES.HALF_OPEN) {
      this.transitionToOpen();
      return;
    }
    this.failureCount += 1;
    if (this.failureCount >= this.failureThreshold) {
      this.transitionToOpen();
    }
  }

  transitionToOpen() {
    this.state = CIRCUIT_STATES.OPEN;
    this.openedAt = this.nowFn();
    this.halfOpenCalls = 0;
    this.halfOpenSuccesses = 0;
  }

  transitionToClosed() {
    this.state = CIRCUIT_STATES.CLOSED;
    this.failureCount = 0;
    this.openedAt = 0;
    this.halfOpenCalls = 0;
    this.halfOpenSuccesses = 0;
  }
}

export class ResilientApiClient {
  constructor({
    transport,
    maxRetries = 3,
    baseDelayMs = 200,
    maxDelayMs = 10_000,
    jitterRatio = 0.25,
    retryStatuses = DEFAULT_RETRY_STATUSES,
    breakerOptions = {},
    sleepFn = defaultSleep,
    randomFn = Math.random,
  } = {}) {
    if (typeof transport !== 'function') {
      throw new TypeError('A transport function is required');
    }
    this.transport = transport;
    this.maxRetries = maxRetries;
    this.baseDelayMs = baseDelayMs;
    this.maxDelayMs = maxDelayMs;
    this.jitterRatio = jitterRatio;
    this.retryStatuses = new Set(retryStatuses);
    this.breaker = new CircuitBreaker(breakerOptions);
    this.sleepFn = sleepFn;
    this.randomFn = randomFn;
  }

  nextDelayMs(attempt, headers = null) {
    const retryAfter = headers ? parseRetryAfterMs(headers) : null;
    if (retryAfter !== null) {
      return retryAfter;
    }
    return computeBackoffDelay({
      attempt,
      baseDelayMs: this.baseDelayMs,
      maxDelayMs: this.maxDelayMs,
      jitterRatio: this.jitterRatio,
      randomFn: this.randomFn,
    });
  }

  async request(url, options = {}) {
    let lastError = null;

    for (let attempt = 0; attempt <= this.maxRetries; attempt += 1) {
      this.breaker.acquireSlot();
      try {
        const response = await this.transport(url, options);
        if (response.ok || !this.retryStatuses.has(response.status)) {
          this.breaker.recordSuccess();
          return response;
        }
        this.breaker.recordFailure();
        lastError = Object.assign(new Error(`HTTP ${response.status} from ${url}`), {
          status: response.status,
        });
        if (attempt < this.maxRetries) {
          await this.sleepFn(this.nextDelayMs(attempt, response.headers));
        }
      } catch (err) {
        if (err instanceof CircuitOpenError) {
          throw err;
        }
        this.breaker.recordFailure();
        lastError = err;
        if (attempt < this.maxRetries) {
          await this.sleepFn(this.nextDelayMs(attempt));
        }
      }
    }

    throw lastError || new Error(`Request failed for ${url}`);
  }
}
