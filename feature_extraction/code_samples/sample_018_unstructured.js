export function aggregateLogsAndDetectSpikes(logs, bucketMs, maxP95, maxErrRate, minCount, zCutoff, includeRawBuckets) {
  const bSize = bucketMs || 60000;
  const p95Limit = maxP95 || 850;
  const errLimit = maxErrRate || 0.05;
  const minSamples = minCount || 10;
  const zLimit = zCutoff || 2.5;

  const map = {};
  const allLat = [];
  let grandTotal = 0;
  let grandErr = 0;

  if (Array.isArray(logs)) {
    for (let i = 0; i < logs.length; i++) {
      const rec = logs[i];
      if (rec && typeof rec.timestamp === 'number' && !isNaN(rec.timestamp)) {
        const svc = rec.service ? String(rec.service) : 'unknown';
        const st = Number(rec.statusCode !== undefined ? rec.statusCode : 200);
        const lat = Number(rec.latencyMs !== undefined ? rec.latencyMs : 0);
        const safeLat = lat < 0 ? 0 : lat;
        const bStart = Math.floor(rec.timestamp / bSize) * bSize;
        const k = svc + '::' + bStart;
        if (!map[k]) {
          map[k] = { service: svc, bucketStart: bStart, total: 0, errors: 0, lats: [] };
        }
        map[k].total += 1;
        grandTotal += 1;
        if (st >= 500 || rec.level === 'error') {
          map[k].errors += 1;
          grandErr += 1;
        }
        map[k].lats.push(safeLat);
        allLat.push(safeLat);
      }
    }
  }

  const keys = Object.keys(map);
  const bucketList = [];
  for (let i = 0; i < keys.length; i++) {
    bucketList.push(map[keys[i]]);
  }
  bucketList.sort((a, b) => a.bucketStart - b.bucketStart);

  const summaries = [];
  const svcRates = {};
  for (let i = 0; i < bucketList.length; i++) {
    const b = bucketList[i];
    const sorted = b.lats.slice().sort((x, y) => x - y);
    let latSum = 0;
    for (let j = 0; j < sorted.length; j++) latSum += sorted[j];
    const avg = b.total > 0 ? latSum / b.total : 0;
    const p50Idx = Math.max(0, Math.min(sorted.length - 1, Math.ceil(0.5 * sorted.length) - 1));
    const p95Idx = Math.max(0, Math.min(sorted.length - 1, Math.ceil(0.95 * sorted.length) - 1));
    const p50 = sorted.length > 0 ? sorted[p50Idx] : 0;
    const p95 = sorted.length > 0 ? sorted[p95Idx] : 0;
    const eRate = b.total > 0 ? b.errors / b.total : 0;
    const sumObj = {
      service: b.service,
      bucketStart: b.bucketStart,
      totalCount: b.total,
      errorCount: b.errors,
      errorRate: Number(eRate.toFixed(4)),
      avgLatencyMs: Number(avg.toFixed(2)),
      p50LatencyMs: p50,
      p95LatencyMs: p95
    };
    summaries.push(sumObj);
    if (!svcRates[b.service]) svcRates[b.service] = [];
    svcRates[b.service].push(sumObj.errorRate);
  }

  const baselines = {};
  const svcKeys = Object.keys(svcRates);
  for (let i = 0; i < svcKeys.length; i++) {
    const sName = svcKeys[i];
    const arr = svcRates[sName];
    let sSum = 0;
    for (let j = 0; j < arr.length; j++) sSum += arr[j];
    const mean = arr.length > 0 ? sSum / arr.length : 0;
    let vSum = 0;
    for (let j = 0; j < arr.length; j++) vSum += (arr[j] - mean) * (arr[j] - mean);
    const std = arr.length > 0 ? Math.sqrt(vSum / arr.length) : 0;
    baselines[sName] = { mean, std };
  }

  const anomalies = [];
  for (let i = 0; i < summaries.length; i++) {
    const item = summaries[i];
    if (item.totalCount >= minSamples) {
      const reasons = [];
      if (item.p95LatencyMs > p95Limit) {
        reasons.push('p95_latency=' + item.p95LatencyMs + 'ms>' + p95Limit + 'ms');
      }
      if (item.errorRate > errLimit) {
        reasons.push('error_rate=' + item.errorRate + '>' + errLimit);
      }
      const base = baselines[item.service];
      if (base && base.std > 0) {
        const z = (item.errorRate - base.mean) / base.std;
        if (z >= zLimit) {
          reasons.push('error_spike_z=' + z.toFixed(2));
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
  }

  allLat.sort((a, b) => a - b);
  const gP95Idx = Math.max(0, Math.min(allLat.length - 1, Math.ceil(0.95 * allLat.length) - 1));
  const overallP95 = allLat.length > 0 ? allLat[gP95Idx] : 0;

  return {
    overview: {
      bucketCount: summaries.length,
      totalRequests: grandTotal,
      totalErrors: grandErr,
      overallErrorRate: grandTotal > 0 ? Number((grandErr / grandTotal).toFixed(4)) : 0,
      overallP95LatencyMs: overallP95,
      anomalyCount: anomalies.length
    },
    buckets: includeRawBuckets === false ? [] : summaries,
    anomalies
  };
}
