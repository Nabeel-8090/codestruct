const DEFAULT_THRESHOLDS = {
  bucketSizeMs: 60_000,
  maxP95LatencyMs: 850,
  maxErrorRate: 0.05,
  minSamplesForSpike: 10,
  zScoreThreshold: 2.5
};

function computePercentile(sortedValues, percentile) {
  if (sortedValues.length === 0) return 0;
  const index = Math.ceil((percentile / 100) * sortedValues.length) - 1;
  const clamped = Math.max(0, Math.min(sortedValues.length - 1, index));
  return sortedValues[clamped];
}

function computeMeanAndStdDev(values) {
  if (values.length === 0) return { mean: 0, stdDev: 0 };
  const mean = values.reduce((acc, v) => acc + v, 0) / values.length;
  const variance = values.reduce((acc, v) => acc + (v - mean) ** 2, 0) / values.length;
  return { mean, stdDev: Math.sqrt(variance) };
}

function normalizeLogRecord(record) {
  if (!record || typeof record.timestamp !== 'number' || Number.isNaN(record.timestamp)) {
    return null;
  }
  const status = Number(record.statusCode ?? 200);
  const latencyMs = Math.max(0, Number(record.latencyMs ?? 0));
  const service = String(record.service || 'unknown');
  return {
    timestamp: record.timestamp,
    service,
    statusCode: status,
    isError: status >= 500 || record.level === 'error',
    latencyMs
  };
}

function bucketLogs(records, bucketSizeMs) {
  const buckets = new Map();
  for (const raw of records) {
    const entry = normalizeLogRecord(raw);
    if (!entry) continue;
    const bucketStart = Math.floor(entry.timestamp / bucketSizeMs) * bucketSizeMs;
    const key = `${entry.service}::${bucketStart}`;
    if (!buckets.has(key)) {
      buckets.set(key, {
        service: entry.service,
        bucketStart,
        totalCount: 0,
        errorCount: 0,
        latencies: []
      });
    }
    const bucket = buckets.get(key);
    bucket.totalCount += 1;
    if (entry.isError) bucket.errorCount += 1;
    bucket.latencies.push(entry.latencyMs);
  }
  return Array.from(buckets.values()).sort((a, b) => a.bucketStart - b.bucketStart);
}

function summarizeBucket(bucket) {
  const sortedLatencies = [...bucket.latencies].sort((a, b) => a - b);
  const errorRate = bucket.totalCount > 0 ? bucket.errorCount / bucket.totalCount : 0;
  const avgLatencyMs = bucket.totalCount > 0
    ? bucket.latencies.reduce((s, v) => s + v, 0) / bucket.totalCount
    : 0;
  return {
    service: bucket.service,
    bucketStart: bucket.bucketStart,
    totalCount: bucket.totalCount,
    errorCount: bucket.errorCount,
    errorRate: Number(errorRate.toFixed(4)),
    avgLatencyMs: Number(avgLatencyMs.toFixed(2)),
    p50LatencyMs: computePercentile(sortedLatencies, 50),
    p95LatencyMs: computePercentile(sortedLatencies, 95)
  };
}

function detectBucketAnomalies(summaries, baselineByService, config) {
  const anomalies = [];
  for (const item of summaries) {
    if (item.totalCount < config.minSamplesForSpike) continue;
    const reasons = [];
    if (item.p95LatencyMs > config.maxP95LatencyMs) {
      reasons.push(`p95_latency=${item.p95LatencyMs}ms>${config.maxP95LatencyMs}ms`);
    }
    if (item.errorRate > config.maxErrorRate) {
      reasons.push(`error_rate=${item.errorRate}>${config.maxErrorRate}`);
    }
    const baseline = baselineByService.get(item.service);
    if (baseline && baseline.stdDev > 0) {
      const zScore = (item.errorRate - baseline.mean) / baseline.stdDev;
      if (zScore >= config.zScoreThreshold) {
        reasons.push(`error_spike_z=${zScore.toFixed(2)}`);
      }
    }
    if (reasons.length > 0) {
      anomalies.push({
        service: item.service,
        bucketStart: item.bucketStart,
        severity: reasons.length >= 2 ? 'critical' : 'warning',
        reasons
      });
    }
  }
  return anomalies;
}

function buildServiceBaselines(summaries) {
  const groupedRates = new Map();
  for (const item of summaries) {
    if (!groupedRates.has(item.service)) groupedRates.set(item.service, []);
    groupedRates.get(item.service).push(item.errorRate);
  }
  const baselines = new Map();
  for (const [service, rates] of groupedRates.entries()) {
    baselines.set(service, computeMeanAndStdDev(rates));
  }
  return baselines;
}

export class LogAnomalyDetector {
  constructor(options = {}) {
    this.config = { ...DEFAULT_THRESHOLDS, ...options };
  }

  analyze(records) {
    const rawBuckets = bucketLogs(records || [], this.config.bucketSizeMs);
    const summaries = rawBuckets.map(summarizeBucket);
    const baselines = buildServiceBaselines(summaries);
    const anomalies = detectBucketAnomalies(summaries, baselines, this.config);

    const totalRequests = summaries.reduce((s, b) => s + b.totalCount, 0);
    const totalErrors = summaries.reduce((s, b) => s + b.errorCount, 0);
    const allLatencies = rawBuckets.flatMap((b) => b.latencies).sort((a, b) => a - b);

    return {
      overview: {
        bucketCount: summaries.length,
        totalRequests,
        totalErrors,
        overallErrorRate: totalRequests > 0 ? Number((totalErrors / totalRequests).toFixed(4)) : 0,
        overallP95LatencyMs: computePercentile(allLatencies, 95),
        anomalyCount: anomalies.length
      },
      buckets: summaries,
      anomalies
    };
  }
}
