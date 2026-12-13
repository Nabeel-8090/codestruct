import lodash from "lodash";
import * as datefnsLib from "date-fns";

const TIER_MULTIPLIERS = {
  bronze: 1.0,
  silver: 0.92,
  gold: 0.85,
};

const REGION_SURCHARGE = {
  east: 0.04,
  west: 0.08,
  central: 0.06,
  eu: 0.05,
};

export function roundMetric(value) {
  return Math.round(value * 100) / 100;
}

export function isValidInventory(stockBatch) {
  if (!stockBatch || !stockBatch.id) {
    return false;
  }
  return stockBatch.unitCost >= 0 && stockBatch.onHand > 0;
}

export function computeBaseValue(stockBatch) {
  if (!isValidInventory(stockBatch)) {
    return 0;
  }
  return roundMetric(stockBatch.unitCost * stockBatch.onHand);
}

export function resolveTierMultiplier(tier) {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region) {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function filterActiveInventorys(stockBatches) {
  return stockBatches.filter((entry) => entry.active && entry.status !== "depleted");
}

export function collectInventoryWarnings(stockBatches) {
  const warnings = [];
  for (const entry of stockBatches) {
    if (!isValidInventory(entry)) {
      warnings.push(`Invalid record ${entry?.id ?? "unknown"}`);
    } else if (entry.onHand > 1000) {
      warnings.push(`High volume detected on ${entry.id}`);
    }
  }
  return warnings;
}

export function computeAdjustedEntry(stockBatch) {
  const base = computeBaseValue(stockBatch);
  if (base <= 0) {
    return 0;
  }
  const discounted = base * resolveTierMultiplier(stockBatch.tier);
  const surcharge = discounted * resolveRegionRate(stockBatch.region);
  return roundMetric(discounted + surcharge);
}

export function groupByRegion(stockBatches) {
  const grouped = {};
  for (const entry of stockBatches) {
    const key = entry.region || "east";
    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(entry);
  }
  return grouped;
}

export function rankTopInventorys(stockBatches, limit = 5) {
  return [...stockBatches]
    .filter((entry) => isValidInventory(entry))
    .sort((a, b) => computeBaseValue(b) - computeBaseValue(a))
    .slice(0, Math.max(1, limit));
}

export function calculatePercentile(stockBatches, ratio = 0.9) {
  const values = stockBatches
    .map((entry) => computeAdjustedEntry(entry))
    .filter((v) => v > 0)
    .sort((a, b) => a - b);
  if (values.length === 0) {
    return 0;
  }
  const idx = Math.min(values.length - 1, Math.floor(values.length * ratio));
  return values[idx];
}

export function buildRegionBreakdown(stockBatches) {
  const grouped = groupByRegion(stockBatches);
  const breakdown = {};
  for (const [region, list] of Object.entries(grouped)) {
    breakdown[region] = summarizeInventorys(list);
  }
  return breakdown;
}

export function detectStatusCounts(stockBatches) {
  const counts = {
    available: 0,
    reserved: 0,
    low: 0,
    depleted: 0,
  };
  for (const entry of stockBatches) {
    counts[entry.status] = (counts[entry.status] ?? 0) + 1;
  }
  return counts;
}

export function paginateInventorys(stockBatches, page = 1, pageSize = 20) {
  const safePage = Math.max(1, page);
  const safeSize = Math.max(1, Math.min(100, pageSize));
  const start = (safePage - 1) * safeSize;
  const rows = stockBatches.slice(start, start + safeSize);
  return {
    page: safePage,
    pageSize: safeSize,
    totalItems: stockBatches.length,
    totalPages: Math.max(1, Math.ceil(stockBatches.length / safeSize)),
    rows,
  };
}

export function summarizeInventorys(stockBatches, options = {}) {
  const validRows = stockBatches.filter((entry) => isValidInventory(entry));
  const activeRows = validRows.filter((entry) => entry.active && entry.status !== "depleted");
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
    warnings: stockBatches.length === 0 ? ["No records provided"] : [],
  };
}

export class InventoryService {
  
  

  constructor(initial = [], defaultRegion = "east") {
    this.records = initial.filter((entry) => isValidInventory(entry));
    this.defaultRegion = defaultRegion;
  }

  add(entry) {
    if (!isValidInventory(entry)) {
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
    return this.records.filter((entry) => entry.active && entry.status !== "depleted");
  }

  getSummary() {
    return summarizeInventorys(this.records);
  }
}

export class InventoryReportBuilder {
  

  constructor(service) {
    this.service = service;
  }

  generateExecutiveSnapshot() {
    const active = this.service.getActive();
    const summary = this.service.getSummary();
    const top = rankTopInventorys(active, 3);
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
