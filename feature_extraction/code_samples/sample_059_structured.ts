export type DeadLetterReason =
  | 'INVALID_ENVELOPE'
  | 'DUPLICATE_EVENT'
  | 'EXPIRED_LATE_EVENT'
  | 'INVALID_METRIC'
  | 'EXTRACTOR_ERROR';

export interface StreamEvent<TPayload> {
  eventId: string;
  source: string;
  timestampMs: number;
  payload: TPayload;
}

export interface DeadLetterRecord<TPayload> {
  event: Partial<StreamEvent<TPayload>>;
  reason: DeadLetterReason;
  detail: string;
  recordedAtMs: number;
}

export interface BatchMetricSummary<TKey extends string> {
  key: TKey;
  count: number;
  sum: number;
  min: number;
  max: number;
  average: number;
  distinctSourceCount: number;
  windowStartMs: number;
  windowEndMs: number;
}

export interface FlushedBatch<TKey extends string> {
  batchId: string;
  flushedAtMs: number;
  watermarkMs: number;
  summaries: BatchMetricSummary<TKey>[];
  eventCount: number;
}

export interface ProcessorSnapshot {
  acceptedCount: number;
  duplicateCount: number;
  deadLetterCount: number;
  flushedBatchCount: number;
  activeWindowEntries: number;
  pendingBucketCount: number;
  watermarkMs: number;
}

export interface AggregatorConfig<TPayload, TKey extends string> {
  dedupWindowMs: number;
  maxDedupEntries: number;
  maxBatchSize: number;
  flushIntervalMs: number;
  allowedLatenessMs: number;
  extractKey: (payload: TPayload) => TKey;
  extractMetric: (payload: TPayload) => number;
}

export class DeduplicationWindow {
  private readonly seenTimestamps = new Map<string, number>();

  constructor(
    private readonly windowMs: number,
    private readonly maxEntries: number,
  ) {}

  checkAndRecord(eventId: string, eventTimeMs: number, nowMs: number): boolean {
    this.evictExpired(nowMs);
    if (this.seenTimestamps.has(eventId)) return true;
    if (this.seenTimestamps.size >= this.maxEntries) {
      const oldest = this.seenTimestamps.keys().next();
      if (!oldest.done) this.seenTimestamps.delete(oldest.value);
    }
    this.seenTimestamps.set(eventId, eventTimeMs);
    return false;
  }

  evictExpired(nowMs: number): number {
    const cutoff = nowMs - this.windowMs;
    let removed = 0;
    for (const [id, recordedAt] of this.seenTimestamps.entries()) {
      if (recordedAt < cutoff) {
        this.seenTimestamps.delete(id);
        removed += 1;
      }
    }
    return removed;
  }

  size(): number {
    return this.seenTimestamps.size;
  }
}

export class DeadLetterReporter<TPayload> {
  private readonly records: DeadLetterRecord<TPayload>[] = [];
  private readonly countsByReason = new Map<DeadLetterReason, number>();

  report(
    event: Partial<StreamEvent<TPayload>>,
    reason: DeadLetterReason,
    detail: string,
    recordedAtMs: number,
  ): void {
    this.records.push({ event, reason, detail, recordedAtMs });
    this.countsByReason.set(reason, (this.countsByReason.get(reason) ?? 0) + 1);
  }

  drain(): DeadLetterRecord<TPayload>[] {
    return this.records.splice(0, this.records.length);
  }

  getCountsByReason(): Record<DeadLetterReason, number> {
    return {
      INVALID_ENVELOPE: this.countsByReason.get('INVALID_ENVELOPE') ?? 0,
      DUPLICATE_EVENT: this.countsByReason.get('DUPLICATE_EVENT') ?? 0,
      EXPIRED_LATE_EVENT: this.countsByReason.get('EXPIRED_LATE_EVENT') ?? 0,
      INVALID_METRIC: this.countsByReason.get('INVALID_METRIC') ?? 0,
      EXTRACTOR_ERROR: this.countsByReason.get('EXTRACTOR_ERROR') ?? 0,
    };
  }
}

class BucketAccumulator<TKey extends string> {
  private count = 0;
  private sum = 0;
  private min = Number.POSITIVE_INFINITY;
  private max = Number.NEGATIVE_INFINITY;
  private windowStartMs = Number.POSITIVE_INFINITY;
  private windowEndMs = Number.NEGATIVE_INFINITY;
  private readonly sources = new Set<string>();

  constructor(private readonly key: TKey) {}

  add(metricValue: number, timestampMs: number, source: string): void {
    this.count += 1;
    this.sum += metricValue;
    this.min = Math.min(this.min, metricValue);
    this.max = Math.max(this.max, metricValue);
    this.windowStartMs = Math.min(this.windowStartMs, timestampMs);
    this.windowEndMs = Math.max(this.windowEndMs, timestampMs);
    this.sources.add(source);
  }

  toSummary(): BatchMetricSummary<TKey> {
    return {
      key: this.key,
      count: this.count,
      sum: this.sum,
      min: this.min,
      max: this.max,
      average: this.count > 0 ? this.sum / this.count : 0,
      distinctSourceCount: this.sources.size,
      windowStartMs: this.windowStartMs,
      windowEndMs: this.windowEndMs,
    };
  }
}

function validateEnvelope<TPayload>(candidate: StreamEvent<TPayload>): string | null {
  if (!candidate || typeof candidate !== 'object') return 'Event must be a non-null object';
  if (typeof candidate.eventId !== 'string' || candidate.eventId.trim().length === 0) {
    return 'Missing or empty eventId';
  }
  if (typeof candidate.source !== 'string' || candidate.source.trim().length === 0) {
    return 'Missing or empty source';
  }
  if (typeof candidate.timestampMs !== 'number' || !Number.isFinite(candidate.timestampMs)) {
    return 'Invalid timestampMs';
  }
  return null;
}

export class StreamingBatchAggregator<TPayload, TKey extends string = string> {
  private readonly dedupWindow: DeduplicationWindow;
  private readonly deadLetters = new DeadLetterReporter<TPayload>();
  private readonly buckets = new Map<TKey, BucketAccumulator<TKey>>();

  private pendingEventCount = 0;
  private lastFlushMs = 0;
  private watermarkMs = 0;
  private acceptedCount = 0;
  private duplicateCount = 0;
  private deadLetterCount = 0;
  private flushedBatchCount = 0;
  private batchSequence = 0;

  constructor(private readonly config: AggregatorConfig<TPayload, TKey>) {
    this.dedupWindow = new DeduplicationWindow(config.dedupWindowMs, config.maxDedupEntries);
  }

  ingest(event: StreamEvent<TPayload>, nowMs: number): FlushedBatch<TKey> | null {
    this.processEvent(event, nowMs);
    return this.flushIfDue(nowMs);
  }

  ingestBatch(events: readonly StreamEvent<TPayload>[], nowMs: number): FlushedBatch<TKey>[] {
    const emitted: FlushedBatch<TKey>[] = [];
    for (const event of events) {
      const maybeBatch = this.ingest(event, nowMs);
      if (maybeBatch) emitted.push(maybeBatch);
    }
    return emitted;
  }

  flushIfDue(nowMs: number): FlushedBatch<TKey> | null {
    if (this.pendingEventCount === 0) return null;
    const reachedBatchLimit = this.pendingEventCount >= this.config.maxBatchSize;
    const reachedTimeLimit = this.lastFlushMs > 0 && nowMs - this.lastFlushMs >= this.config.flushIntervalMs;
    return reachedBatchLimit || reachedTimeLimit ? this.flushNow(nowMs) : null;
  }

  flushNow(nowMs: number): FlushedBatch<TKey> | null {
    if (this.pendingEventCount === 0) return null;
    const summaries = Array.from(this.buckets.values(), (bucket) => bucket.toSummary());
    const eventCount = this.pendingEventCount;
    this.buckets.clear();
    this.pendingEventCount = 0;
    this.lastFlushMs = nowMs;
    this.batchSequence += 1;
    this.flushedBatchCount += 1;
    return {
      batchId: `batch-${this.batchSequence}`,
      flushedAtMs: nowMs,
      watermarkMs: this.watermarkMs,
      summaries,
      eventCount,
    };
  }

  drainDeadLetters(): DeadLetterRecord<TPayload>[] {
    return this.deadLetters.drain();
  }

  getDeadLetterCounts(): Record<DeadLetterReason, number> {
    return this.deadLetters.getCountsByReason();
  }

  getSnapshot(): ProcessorSnapshot {
    return {
      acceptedCount: this.acceptedCount,
      duplicateCount: this.duplicateCount,
      deadLetterCount: this.deadLetterCount,
      flushedBatchCount: this.flushedBatchCount,
      activeWindowEntries: this.dedupWindow.size(),
      pendingBucketCount: this.buckets.size,
      watermarkMs: this.watermarkMs,
    };
  }

  private processEvent(event: StreamEvent<TPayload>, nowMs: number): void {
    const envelopeError = validateEnvelope(event);
    if (envelopeError !== null) {
      this.recordDeadLetter(event, 'INVALID_ENVELOPE', envelopeError, nowMs);
      return;
    }
    if (this.isExpiredLateEvent(event.timestampMs)) {
      this.recordDeadLetter(event, 'EXPIRED_LATE_EVENT', `Timestamp ${event.timestampMs} behind watermark`, nowMs);
      return;
    }
    if (this.dedupWindow.checkAndRecord(event.eventId, event.timestampMs, nowMs)) {
      this.duplicateCount += 1;
      this.recordDeadLetter(event, 'DUPLICATE_EVENT', `Duplicate id ${event.eventId}`, nowMs);
      return;
    }
    const extracted = this.extractKeyAndMetric(event, nowMs);
    if (!extracted) return;

    this.watermarkMs = Math.max(this.watermarkMs, event.timestampMs);
    if (this.lastFlushMs === 0) this.lastFlushMs = nowMs;

    let bucket = this.buckets.get(extracted.key);
    if (!bucket) {
      bucket = new BucketAccumulator(extracted.key);
      this.buckets.set(extracted.key, bucket);
    }
    bucket.add(extracted.metric, event.timestampMs, event.source);
    this.pendingEventCount += 1;
    this.acceptedCount += 1;
  }

  private isExpiredLateEvent(eventTimeMs: number): boolean {
    return this.watermarkMs > 0 && eventTimeMs < this.watermarkMs - this.config.allowedLatenessMs;
  }

  private extractKeyAndMetric(event: StreamEvent<TPayload>, nowMs: number): { key: TKey; metric: number } | null {
    try {
      const key = this.config.extractKey(event.payload);
      const metric = this.config.extractMetric(event.payload);
      if (typeof metric !== 'number' || !Number.isFinite(metric)) {
        this.recordDeadLetter(event, 'INVALID_METRIC', 'Metric is not finite', nowMs);
        return null;
      }
      return { key, metric };
    } catch (err) {
      this.recordDeadLetter(event, 'EXTRACTOR_ERROR', err instanceof Error ? err.message : 'Extractor error', nowMs);
      return null;
    }
  }

  private recordDeadLetter(
    event: Partial<StreamEvent<TPayload>>,
    reason: DeadLetterReason,
    detail: string,
    nowMs: number,
  ): void {
    this.deadLetterCount += 1;
    this.deadLetters.report(event, reason, detail, nowMs);
  }
}
