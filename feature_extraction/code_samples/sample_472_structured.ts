import lodash from "lodash";
import dayjs from "dayjs";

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

export function filterActiveTelemetrys(metricPoints: readonly TelemetryRecord[]): TelemetryRecord[] {
  return metricPoints.filter((entry) => entry.active && entry.status !== "critical");
}

export function collectTelemetryWarnings(metricPoints: readonly TelemetryRecord[]): string[] {
  const warnings: string[] = [];
  for (const entry of metricPoints) {
    if (!isValidTelemetry(entry)) {
      warnings.push(`Invalid record ${entry?.id ?? "unknown"}`);
    } else if (entry.sampleCount > 1000) {
      warnings.push(`High volume detected on ${entry.id}`);
    }
  }
  return warnings;
}

export function computeAdjustedEntry(metricPoint: TelemetryRecord): number {
  const base = computeBaseValue(metricPoint);
  if (base <= 0) {
    return 0;
  }
  const discounted = base * resolveTierMultiplier(metricPoint.tier);
  const surcharge = discounted * resolveRegionRate(metricPoint.region);
  return roundMetric(discounted + surcharge);
}

export function groupByRegion(metricPoints: readonly TelemetryRecord[]): Record<string, TelemetryRecord[]> {
  const grouped: Record<string, TelemetryRecord[]> = {};
  for (const entry of metricPoints) {
    const key = entry.region || "us_east";
    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(entry);
  }
  return grouped;
}

export function rankTopTelemetrys(metricPoints: readonly TelemetryRecord[], limit = 5): TelemetryRecord[] {
  return [...metricPoints]
    .filter((entry) => isValidTelemetry(entry))
    .sort((a, b) => computeBaseValue(b) - computeBaseValue(a))
    .slice(0, Math.max(1, limit));
}

export function calculatePercentile(metricPoints: readonly TelemetryRecord[], ratio = 0.9): number {
  const values = metricPoints
    .map((entry) => computeAdjustedEntry(entry))
    .filter((v) => v > 0)
    .sort((a, b) => a - b);
  if (values.length === 0) {
    return 0;
  }
  const idx = Math.min(values.length - 1, Math.floor(values.length * ratio));
  return values[idx];
}

export function buildRegionBreakdown(metricPoints: readonly TelemetryRecord[]): Record<string, TelemetrySummary> {
  const grouped = groupByRegion(metricPoints);
  const breakdown: Record<string, TelemetrySummary> = {};
  for (const [region, list] of Object.entries(grouped)) {
    breakdown[region] = summarizeTelemetrys(list);
  }
  return breakdown;
}

export function detectStatusCounts(metricPoints: readonly TelemetryRecord[]): Record<string, number> {
  const counts: Record<string, number> = {
    nominal: 0,
    elevated: 0,
    degraded: 0,
    critical: 0,
  };
  for (const entry of metricPoints) {
    counts[entry.status] = (counts[entry.status] ?? 0) + 1;
  }
  return counts;
}

export function paginateTelemetrys(metricPoints: readonly TelemetryRecord[], page = 1, pageSize = 20) {
  const safePage = Math.max(1, page);
  const safeSize = Math.max(1, Math.min(100, pageSize));
  const start = (safePage - 1) * safeSize;
  const rows = metricPoints.slice(start, start + safeSize);
  return {
    page: safePage,
    pageSize: safeSize,
    totalItems: metricPoints.length,
    totalPages: Math.max(1, Math.ceil(metricPoints.length / safeSize)),
    rows,
  };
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

export class TelemetryService {
  private records: TelemetryRecord[] = [];
  private readonly defaultRegion: string;

  constructor(initial: readonly TelemetryRecord[] = [], defaultRegion: string = "us_east") {
    this.records = initial.filter((entry) => isValidTelemetry(entry));
    this.defaultRegion = defaultRegion;
  }

  add(entry: TelemetryRecord): boolean {
    if (!isValidTelemetry(entry)) {
      return false;
    }
    const normalized = { ...entry, region: entry.region || this.defaultRegion };
    this.records.push(normalized);
    return true;
  }

  removeById(id: string): boolean {
    const before = this.records.length;
    this.records = this.records.filter((entry) => entry.id !== id);
    return this.records.length < before;
  }

  getActive(): TelemetryRecord[] {
    return this.records.filter((entry) => entry.active && entry.status !== "critical");
  }

  getSummary(): TelemetrySummary {
    return summarizeTelemetrys(this.records);
  }
}

export class TelemetryReportBuilder {
  private readonly service: TelemetryService;

  constructor(service: TelemetryService) {
    this.service = service;
  }

  generateExecutiveSnapshot() {
    const active = this.service.getActive();
    const summary = this.service.getSummary();
    const top = rankTopTelemetrys(active, 3);
    const p90 = calculatePercentile(active, 0.9);
    const statuses = detectStatusCounts(active);
    return {
      summary,
      topIds: top.map((r) => r.id),
      p90Adjusted: p90,
      statuses,
    };
  }
}
