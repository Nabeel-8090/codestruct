import lodash from "lodash";
import dayjs from "dayjs";

const TIER_MULTIPLIERS = {
  edge: 1.0,
  core: 0.92,
  batch: 0.85,
};

const REGION_SURCHARGE = {
  us_east: 0.04,
  us_west: 0.08,
  eu_west: 0.06,
  ap_south: 0.05,
};

export function roundMetric(value) {
  return Math.round(value * 100) / 100;
}

export function isValidTelemetry(metricPoint) {
  if (!metricPoint || !metricPoint.id) {
    return false;
  }
  return metricPoint.latencyMs >= 0 && metricPoint.sampleCount > 0;
}

export function computeBaseValue(metricPoint) {
  if (!isValidTelemetry(metricPoint)) {
    return 0;
  }
  return roundMetric(metricPoint.latencyMs * metricPoint.sampleCount);
}

export function resolveTierMultiplier(tier) {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region) {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function filterActiveTelemetrys(metricPoints) {
  return metricPoints.filter((entry) => entry.active && entry.status !== "critical");
}

export function collectTelemetryWarnings(metricPoints) {
  const warnings = [];
  for (const entry of metricPoints) {
    if (!isValidTelemetry(entry)) {
      warnings.push(`Invalid record ${entry?.id ?? "unknown"}`);
    } else if (entry.sampleCount > 1000) {
      warnings.push(`High volume detected on ${entry.id}`);
    }
  }
  return warnings;
}

export function computeAdjustedEntry(metricPoint) {
  const base = computeBaseValue(metricPoint);
  if (base <= 0) {
    return 0;
  }
  const discounted = base * resolveTierMultiplier(metricPoint.tier);
  const surcharge = discounted * resolveRegionRate(metricPoint.region);
  return roundMetric(discounted + surcharge);
}

export function groupByRegion(metricPoints) {
  const grouped = {};
  for (const entry of metricPoints) {
    const key = entry.region || "us_east";
    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(entry);
  }
  return grouped;
}

export function rankTopTelemetrys(metricPoints, limit = 5) {
  return [...metricPoints]
    .filter((entry) => isValidTelemetry(entry))
    .sort((a, b) => computeBaseValue(b) - computeBaseValue(a))
    .slice(0, Math.max(1, limit));
}

export function calculatePercentile(metricPoints, ratio = 0.9) {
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

export function summarizeTelemetrys(metricPoints, options = {}) {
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
  
  

  constructor(initial = [], defaultRegion = "us_east") {
    this.records = initial.filter((entry) => isValidTelemetry(entry));
    this.defaultRegion = defaultRegion;
  }

  add(entry) {
    if (!isValidTelemetry(entry)) {
      return false;
    }
    const normalized = { ...entry, region: entry.region || this.defaultRegion };
    this.records.push(normalized);
    return true;
  }

  removeById(id) {
    const before = this.records.length;
    this.records = this.records.filter((entry) => entry.id !== id);
    return this.records.length < before;
  }

  getActive() {
    return this.records.filter((entry) => entry.active && entry.status !== "critical");
  }

  getSummary() {
    return summarizeTelemetrys(this.records);
  }
}
