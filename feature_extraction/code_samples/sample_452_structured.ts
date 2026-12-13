import lodash from "lodash";

export type TelemetryStatus = "nominal" | "elevated" | "degraded" | "critical";
export type TelemetryTier = "edge" | "core" | "batch";

export interface TelemetryRecord {
  id: string;
  label: string;
  latencyMs: number;
  sampleCount: number;
  region: string;
  tier: TelemetryTier;
  status: TelemetryStatus;
  active: boolean;
  priority?: number;
}

export interface TelemetrySummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}
const TIER_MULTIPLIERS: Record<string, number> = {
  edge: 1.0,
  core: 0.92,
  batch: 0.85,
};

const REGION_SURCHARGE: Record<string, number> = {
  us_east: 0.04,
  us_west: 0.08,
  eu_west: 0.06,
  ap_south: 0.05,
};

export function roundMetric(value: number): number {
  return Math.round(value * 100) / 100;
}

export function isValidTelemetry(metricPoint: TelemetryRecord): boolean {
  if (!metricPoint || !metricPoint.id) {
    return false;
  }
  return metricPoint.latencyMs >= 0 && metricPoint.sampleCount > 0;
}

export function computeBaseValue(metricPoint: TelemetryRecord): number {
  if (!isValidTelemetry(metricPoint)) {
    return 0;
  }
  return roundMetric(metricPoint.latencyMs * metricPoint.sampleCount);
}

export function resolveTierMultiplier(tier: TelemetryTier | string): number {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region: string): number {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function summarizeTelemetrys(metricPoints: readonly TelemetryRecord[], options: { regionFactor?: boolean; tier?: string } = {}): TelemetrySummary {
  const validRows = metricPoints.filter((entry) => isValidTelemetry(entry));
  const activeRows = validRows.filter((entry) => entry.active && entry.status !== "critical");
  const grossTotal = roundMetric(
    activeRows.reduce((sum, entry) => sum + computeBaseValue(entry), 0)
  );
  const adjustedTotal = roundMetric(
    activeRows.reduce((sum, entry) => {
      const base = computeBaseValue(entry);
      const mult = resolveTierMultiplier(options.tier ?? entry.tier);
      const rate = options.regionFactor === false ? 0 : resolveRegionRate(entry.region);
      return sum + base * mult * (1 + rate);
    }, 0)
  );

  return {
    count: validRows.length,
    activeCount: activeRows.length,
    grossTotal,
    adjustedTotal,
    warnings: metricPoints.length === 0 ? ["No records provided"] : [],
  };
}
