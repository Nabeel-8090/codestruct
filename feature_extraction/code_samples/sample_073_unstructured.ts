export function calculateDashboardMetrics(
  rawPoints: any[],
  bucketMs: number,
  aggMode: string,
  windowLen: number,
  alphaFactor: number,
  includeAnomalies: boolean,
  anomalyThreshold: number,
  roundDigits: number
): any {
  if (!rawPoints || rawPoints.length === 0 || bucketMs <= 0) {
    return { downsampled: [], smoothed: [], overallMin: 0, overallMax: 0, anomalies: [] };
  }

  const ordered = rawPoints.slice();
  for (let i = 0; i < ordered.length; i++) {
    for (let j = i + 1; j < ordered.length; j++) {
      if (ordered[i].timestampMs > ordered[j].timestampMs) {
        const tmp = ordered[i];
        ordered[i] = ordered[j];
        ordered[j] = tmp;
      }
    }
  }

  const grouped: Record<string, any[]> = {};
  const bucketKeys: number[] = [];
  for (let i = 0; i < ordered.length; i++) {
    const pt = ordered[i];
    const start = Math.floor(pt.timestampMs / bucketMs) * bucketMs;
    const key = String(start);
    if (!grouped[key]) {
      grouped[key] = [];
      bucketKeys.push(start);
    }
    grouped[key].push(pt);
  }

  const downsampled: any[] = [];
  const factor = Math.pow(10, roundDigits > 0 ? roundDigits : 4);

  for (let k = 0; k < bucketKeys.length; k++) {
    const bStart = bucketKeys[k];
    const arr = grouped[String(bStart)];
    let outVal = 0;
    if (aggMode === 'avg') {
      let s = 0;
      for (let i = 0; i < arr.length; i++) s += arr[i].value;
      outVal = s / arr.length;
    } else if (aggMode === 'sum') {
      let s = 0;
      for (let i = 0; i < arr.length; i++) s += arr[i].value;
      outVal = s;
    } else if (aggMode === 'min') {
      let m = arr[0].value;
      for (let i = 1; i < arr.length; i++) {
        if (arr[i].value < m) m = arr[i].value;
      }
      outVal = m;
    } else if (aggMode === 'max') {
      let m = arr[0].value;
      for (let i = 1; i < arr.length; i++) {
        if (arr[i].value > m) m = arr[i].value;
      }
      outVal = m;
    } else if (aggMode === 'last') {
      outVal = arr[arr.length - 1].value;
    } else {
      let s = 0;
      for (let i = 0; i < arr.length; i++) s += arr[i].value;
      outVal = s / arr.length;
    }
    downsampled.push({ timestampMs: bStart, value: Math.round(outVal * factor) / factor });
  }

  const smoothed: any[] = [];
  const anomalies: any[] = [];
  const win = windowLen < 1 ? 1 : windowLen;
  const a = alphaFactor > 1 ? 1 : alphaFactor < 0.01 ? 0.01 : alphaFactor;
  let lastEma = downsampled[0].value;
  let globalMin = downsampled[0].value;
  let globalMax = downsampled[0].value;

  for (let i = 0; i < downsampled.length; i++) {
    const item = downsampled[i];
    if (item.value < globalMin) globalMin = item.value;
    if (item.value > globalMax) globalMax = item.value;

    let smaVal: any = null;
    if (i + 1 >= win) {
      let winSum = 0;
      for (let j = i - win + 1; j <= i; j++) {
        winSum += downsampled[j].value;
      }
      smaVal = Math.round((winSum / win) * factor) / factor;
    }

    const emaVal = i === 0 ? item.value : a * item.value + (1 - a) * lastEma;
    lastEma = emaVal;
    const roundedEma = Math.round(emaVal * factor) / factor;

    if (includeAnomalies && smaVal !== null) {
      if (Math.abs(item.value - smaVal) > anomalyThreshold) {
        anomalies.push({ timestampMs: item.timestampMs, value: item.value, baseline: smaVal });
      }
    }

    smoothed.push({
      timestampMs: item.timestampMs,
      rawValue: item.value,
      sma: smaVal,
      ema: roundedEma,
    });
  }

  return { downsampled, smoothed, overallMin: globalMin, overallMax: globalMax, anomalies };
}
