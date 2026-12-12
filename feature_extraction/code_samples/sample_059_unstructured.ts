export interface StreamRunnerConfig {
  dedupMs: number;
  maxDedup: number;
  batchLimit: number;
  flushEveryMs: number;
  latenessMs: number;
  keyField?: string;
  metricField?: string;
  keyFn?: (payload: any) => string;
  metricFn?: (payload: any) => number;
  onDeadLetter?: (entry: any) => void;
  includeEmptyBatches?: boolean;
  strictSources?: string[];
  extraTags?: Record<string, any>;
}

export class MonolithicStreamAggregator {
  public seenIds: Array<{ id: string; ts: number }> = [];
  public seenLookup: Record<string, number> = {};
  public currentBuckets: Record<string, any> = {};
  public deadLetters: Array<any> = [];
  public deadLetterStats: Record<string, number> = {};
  public pendingCount = 0;
  public lastFlushTime = 0;
  public highWatermark = 0;
  public totalAccepted = 0;
  public totalDupes = 0;
  public totalDead = 0;
  public batchCounter = 0;
  public historyBatches: Array<any> = [];

  constructor(public cfg: StreamRunnerConfig) {}

  public processEventsAndFlush(
    events: any[],
    nowMs: number,
    forceFlush: boolean,
    overrideBatchLimit: number,
    overrideWindowMs: number,
    skipDedup: boolean,
    allowNegativeMetrics: boolean,
    tagPrefix: string,
  ): { batches: any[]; deadLetters: any[]; stats: any } {
    const emittedBatches: any[] = [];
    const effectiveBatchLimit = overrideBatchLimit > 0 ? overrideBatchLimit : this.cfg.batchLimit;
    const effectiveWindowMs = overrideWindowMs > 0 ? overrideWindowMs : this.cfg.dedupMs;

    for (let i = 0; i < events.length; i++) {
      const ev = events[i];

      if (!ev || typeof ev !== 'object') {
        this.totalDead++;
        this.deadLetterStats['INVALID_ENVELOPE'] = (this.deadLetterStats['INVALID_ENVELOPE'] || 0) + 1;
        const rec = { event: ev, reason: 'INVALID_ENVELOPE', detail: 'Not an object', at: nowMs };
        this.deadLetters.push(rec);
        if (this.cfg.onDeadLetter) this.cfg.onDeadLetter(rec);
        continue;
      }

      if (!ev.eventId || typeof ev.eventId !== 'string' || ev.eventId.trim() === '') {
        this.totalDead++;
        this.deadLetterStats['INVALID_ENVELOPE'] = (this.deadLetterStats['INVALID_ENVELOPE'] || 0) + 1;
        const rec = { event: ev, reason: 'INVALID_ENVELOPE', detail: 'Missing eventId', at: nowMs };
        this.deadLetters.push(rec);
        if (this.cfg.onDeadLetter) this.cfg.onDeadLetter(rec);
        continue;
      }

      if (!ev.source || typeof ev.source !== 'string') {
        this.totalDead++;
        this.deadLetterStats['INVALID_ENVELOPE'] = (this.deadLetterStats['INVALID_ENVELOPE'] || 0) + 1;
        const rec = { event: ev, reason: 'INVALID_ENVELOPE', detail: 'Missing source', at: nowMs };
        this.deadLetters.push(rec);
        if (this.cfg.onDeadLetter) this.cfg.onDeadLetter(rec);
        continue;
      }

      if (this.cfg.strictSources && this.cfg.strictSources.length > 0) {
        if (this.cfg.strictSources.indexOf(ev.source) === -1) {
          this.totalDead++;
          this.deadLetterStats['INVALID_ENVELOPE'] = (this.deadLetterStats['INVALID_ENVELOPE'] || 0) + 1;
          const rec = { event: ev, reason: 'INVALID_ENVELOPE', detail: 'Disallowed source', at: nowMs };
          this.deadLetters.push(rec);
          if (this.cfg.onDeadLetter) this.cfg.onDeadLetter(rec);
          continue;
        }
      }

      if (typeof ev.timestampMs !== 'number' || !Number.isFinite(ev.timestampMs)) {
        this.totalDead++;
        this.deadLetterStats['INVALID_ENVELOPE'] = (this.deadLetterStats['INVALID_ENVELOPE'] || 0) + 1;
        const rec = { event: ev, reason: 'INVALID_ENVELOPE', detail: 'Invalid timestamp', at: nowMs };
        this.deadLetters.push(rec);
        if (this.cfg.onDeadLetter) this.cfg.onDeadLetter(rec);
        continue;
      }

      if (this.highWatermark > 0 && ev.timestampMs < this.highWatermark - this.cfg.latenessMs) {
        this.totalDead++;
        this.deadLetterStats['EXPIRED_LATE_EVENT'] = (this.deadLetterStats['EXPIRED_LATE_EVENT'] || 0) + 1;
        const rec = {
          event: ev,
          reason: 'EXPIRED_LATE_EVENT',
          detail: 'Behind watermark ' + this.highWatermark,
          at: nowMs,
        };
        this.deadLetters.push(rec);
        if (this.cfg.onDeadLetter) this.cfg.onDeadLetter(rec);
        continue;
      }

      if (!skipDedup) {
        const cutoff = nowMs - effectiveWindowMs;
        const nextSeen: Array<{ id: string; ts: number }> = [];
        for (let s = 0; s < this.seenIds.length; s++) {
          if (this.seenIds[s].ts >= cutoff) {
            nextSeen.push(this.seenIds[s]);
          } else {
            delete this.seenLookup[this.seenIds[s].id];
          }
        }
        this.seenIds = nextSeen;

        if (this.seenLookup[ev.eventId] !== undefined) {
          this.totalDupes++;
          this.totalDead++;
          this.deadLetterStats['DUPLICATE_EVENT'] = (this.deadLetterStats['DUPLICATE_EVENT'] || 0) + 1;
          const rec = { event: ev, reason: 'DUPLICATE_EVENT', detail: 'Duplicate ' + ev.eventId, at: nowMs };
          this.deadLetters.push(rec);
          if (this.cfg.onDeadLetter) this.cfg.onDeadLetter(rec);
          continue;
        }

        if (this.seenIds.length >= this.cfg.maxDedup) {
          const evicted = this.seenIds.shift();
          if (evicted) {
            delete this.seenLookup[evicted.id];
          }
        }
        this.seenIds.push({ id: ev.eventId, ts: ev.timestampMs });
        this.seenLookup[ev.eventId] = ev.timestampMs;
      }

      let bucketKey = '';
      let metricVal = 0;
      try {
        if (this.cfg.keyFn) {
          bucketKey = String(this.cfg.keyFn(ev.payload));
        } else if (this.cfg.keyField && ev.payload) {
          bucketKey = String(ev.payload[this.cfg.keyField]);
        } else {
          bucketKey = 'default';
        }
        if (tagPrefix) {
          bucketKey = tagPrefix + ':' + bucketKey;
        }

        if (this.cfg.metricFn) {
          metricVal = this.cfg.metricFn(ev.payload);
        } else if (this.cfg.metricField && ev.payload) {
          metricVal = Number(ev.payload[this.cfg.metricField]);
        } else {
          metricVal = 1;
        }
      } catch (err: any) {
        this.totalDead++;
        this.deadLetterStats['EXTRACTOR_ERROR'] = (this.deadLetterStats['EXTRACTOR_ERROR'] || 0) + 1;
        const rec = { event: ev, reason: 'EXTRACTOR_ERROR', detail: err?.message || 'Error', at: nowMs };
        this.deadLetters.push(rec);
        if (this.cfg.onDeadLetter) this.cfg.onDeadLetter(rec);
        continue;
      }

      if (typeof metricVal !== 'number' || !Number.isFinite(metricVal) || (!allowNegativeMetrics && metricVal < 0)) {
        this.totalDead++;
        this.deadLetterStats['INVALID_METRIC'] = (this.deadLetterStats['INVALID_METRIC'] || 0) + 1;
        const rec = { event: ev, reason: 'INVALID_METRIC', detail: 'Invalid metric value', at: nowMs };
        this.deadLetters.push(rec);
        if (this.cfg.onDeadLetter) this.cfg.onDeadLetter(rec);
        continue;
      }

      if (ev.timestampMs > this.highWatermark) {
        this.highWatermark = ev.timestampMs;
      }
      if (this.lastFlushTime === 0) {
        this.lastFlushTime = nowMs;
      }

      if (!this.currentBuckets[bucketKey]) {
        this.currentBuckets[bucketKey] = {
          key: bucketKey,
          count: 0,
          sum: 0,
          min: Number.POSITIVE_INFINITY,
          max: Number.NEGATIVE_INFINITY,
          startTs: Number.POSITIVE_INFINITY,
          endTs: Number.NEGATIVE_INFINITY,
          sources: [] as string[],
        };
      }
      const b = this.currentBuckets[bucketKey];
      b.count += 1;
      b.sum += metricVal;
      if (metricVal < b.min) b.min = metricVal;
      if (metricVal > b.max) b.max = metricVal;
      if (ev.timestampMs < b.startTs) b.startTs = ev.timestampMs;
      if (ev.timestampMs > b.endTs) b.endTs = ev.timestampMs;
      if (b.sources.indexOf(ev.source) === -1) b.sources.push(ev.source);

      this.pendingCount++;
      this.totalAccepted++;

      if (this.pendingCount >= effectiveBatchLimit) {
        this.batchCounter++;
        const summaries: any[] = [];
        const bKeys = Object.keys(this.currentBuckets);
        for (let k = 0; k < bKeys.length; k++) {
          const item = this.currentBuckets[bKeys[k]];
          summaries.push({
            key: item.key,
            count: item.count,
            sum: item.sum,
            min: item.min,
            max: item.max,
            average: item.count > 0 ? item.sum / item.count : 0,
            distinctSourceCount: item.sources.length,
            windowStartMs: item.startTs,
            windowEndMs: item.endTs,
          });
        }
        const batchObj = {
          batchId: 'batch-' + this.batchCounter,
          flushedAtMs: nowMs,
          watermarkMs: this.highWatermark,
          summaries,
          eventCount: this.pendingCount,
        };
        emittedBatches.push(batchObj);
        this.historyBatches.push(batchObj);
        this.currentBuckets = {};
        this.pendingCount = 0;
        this.lastFlushTime = nowMs;
      }
    }

    const timeExpired = this.lastFlushTime > 0 && nowMs - this.lastFlushTime >= this.cfg.flushEveryMs;
    if ((forceFlush || timeExpired) && (this.pendingCount > 0 || this.cfg.includeEmptyBatches)) {
      this.batchCounter++;
      const summaries: any[] = [];
      const bKeys = Object.keys(this.currentBuckets);
      for (let k = 0; k < bKeys.length; k++) {
        const item = this.currentBuckets[bKeys[k]];
        summaries.push({
          key: item.key,
          count: item.count,
          sum: item.sum,
          min: item.min,
          max: item.max,
          average: item.count > 0 ? item.sum / item.count : 0,
          distinctSourceCount: item.sources.length,
          windowStartMs: item.startTs,
          windowEndMs: item.endTs,
        });
      }
      const batchObj = {
        batchId: 'batch-' + this.batchCounter,
        flushedAtMs: nowMs,
        watermarkMs: this.highWatermark,
        summaries,
        eventCount: this.pendingCount,
      };
      emittedBatches.push(batchObj);
      this.historyBatches.push(batchObj);
      this.currentBuckets = {};
      this.pendingCount = 0;
      this.lastFlushTime = nowMs;
    }

    const drainedDead = this.deadLetters.splice(0, this.deadLetters.length);
    return {
      batches: emittedBatches,
      deadLetters: drainedDead,
      stats: {
        acceptedCount: this.totalAccepted,
        duplicateCount: this.totalDupes,
        deadLetterCount: this.totalDead,
        flushedBatchCount: this.batchCounter,
        activeWindowEntries: this.seenIds.length,
        pendingBucketCount: Object.keys(this.currentBuckets).length,
        watermarkMs: this.highWatermark,
      },
    };
  }
}
