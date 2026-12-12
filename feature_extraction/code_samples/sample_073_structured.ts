export type AggregationMode = 'avg' | 'min' | 'max' | 'sum' | 'last';

export interface MetricSample<TMeta = Record<string, string>> {
  readonly timestampMs: number;
  readonly value: number;
  readonly meta?: TMeta;
}

export interface DownsampleConfig {
  readonly bucketSizeMs: number;
  readonly mode: AggregationMode;
}

export interface SmoothedPoint {
  readonly timestampMs: number;
  readonly rawValue: number;
  readonly sma: number | null;
  readonly ema: number;
}

export interface SeriesAnalytics {
  readonly downsampled: readonly MetricSample[];
  readonly smoothed: readonly SmoothedPoint[];
  readonly overallMin: number;
  readonly overallMax: number;
}

const AGGREGATORS: Record<AggregationMode, (values: readonly number[]) => number> = {
  avg: (values) => values.reduce((acc, v) => acc + v, 0) / values.length,
  min: (values) => Math.min(...values),
  max: (values) => Math.max(...values),
  sum: (values) => values.reduce((acc, v) => acc + v, 0),
  last: (values) => values[values.length - 1],
};

export function downsampleSeries<TMeta>(
  samples: readonly MetricSample<TMeta>[],
  config: DownsampleConfig
): MetricSample<TMeta>[] {
  if (samples.length === 0 || config.bucketSizeMs <= 0) {
    return [];
  }

  const sorted = [...samples].sort((a, b) => a.timestampMs - b.timestampMs);
  const buckets = new Map<number, MetricSample<TMeta>[]>();

  for (const sample of sorted) {
    const bucketStart = Math.floor(sample.timestampMs / config.bucketSizeMs) * config.bucketSizeMs;
    const list = buckets.get(bucketStart);
    if (list) {
      list.push(sample);
    } else {
      buckets.set(bucketStart, [sample]);
    }
  }

  const aggregator = AGGREGATORS[config.mode];
  const result: MetricSample<TMeta>[] = [];

  for (const [bucketStart, bucketSamples] of buckets.entries()) {
    const values = bucketSamples.map((s) => s.value);
    result.push({
      timestampMs: bucketStart,
      value: Number(aggregator(values).toFixed(4)),
    });
  }

  return result;
}

export function computeMovingAverages(
  samples: readonly MetricSample[],
  windowSize: number,
  emaAlpha: number
): SmoothedPoint[] {
  if (samples.length === 0) {
    return [];
  }

  const validWindow = Math.max(1, windowSize);
  const alpha = Math.min(1, Math.max(0.01, emaAlpha));
  const points: SmoothedPoint[] = [];
  let rollingSum = 0;
  let prevEma = samples[0].value;

  for (let i = 0; i < samples.length; i++) {
    const current = samples[i];
    rollingSum += current.value;
    if (i >= validWindow) {
      rollingSum -= samples[i - validWindow].value;
    }

    const sma = i + 1 >= validWindow ? Number((rollingSum / validWindow).toFixed(4)) : null;
    const ema = i === 0 ? current.value : alpha * current.value + (1 - alpha) * prevEma;
    prevEma = ema;

    points.push({
      timestampMs: current.timestampMs,
      rawValue: current.value,
      sma,
      ema: Number(ema.toFixed(4)),
    });
  }

  return points;
}

export function analyzeDashboardSeries(
  samples: readonly MetricSample[],
  downsampleConfig: DownsampleConfig,
  smaWindow: number,
  emaAlpha: number
): SeriesAnalytics {
  const downsampled = downsampleSeries(samples, downsampleConfig);
  const smoothed = computeMovingAverages(downsampled, smaWindow, emaAlpha);

  if (downsampled.length === 0) {
    return { downsampled: [], smoothed: [], overallMin: 0, overallMax: 0 };
  }

  let overallMin = downsampled[0].value;
  let overallMax = downsampled[0].value;
  for (const point of downsampled) {
    if (point.value < overallMin) overallMin = point.value;
    if (point.value > overallMax) overallMax = point.value;
  }

  return { downsampled, smoothed, overallMin, overallMax };
}
