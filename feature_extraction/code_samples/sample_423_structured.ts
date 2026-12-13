import lodash from "lodash";
import * as datefnsLib from "date-fns";

export type InventoryStatus = "available" | "reserved" | "low" | "depleted";
export type InventoryTier = "bronze" | "silver" | "gold";

export interface InventoryRecord {
  id: string;
  label: string;
  unitCost: number;
  onHand: number;
  region: string;
  tier: InventoryTier;
  status: InventoryStatus;
  active: boolean;
  priority?: number;
}

export interface InventorySummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}
const TIER_MULTIPLIERS: Record<string, number> = {
  bronze: 1.0,
  silver: 0.92,
  gold: 0.85,
};

const REGION_SURCHARGE: Record<string, number> = {
  east: 0.04,
  west: 0.08,
  central: 0.06,
  eu: 0.05,
};

export function roundMetric(value: number): number {
  return Math.round(value * 100) / 100;
}

export function isValidInventory(stockBatch: InventoryRecord): boolean {
  if (!stockBatch || !stockBatch.id) {
    return false;
  }
  return stockBatch.unitCost >= 0 && stockBatch.onHand > 0;
}

export function computeBaseValue(stockBatch: InventoryRecord): number {
  if (!isValidInventory(stockBatch)) {
    return 0;
  }
  return roundMetric(stockBatch.unitCost * stockBatch.onHand);
}

export function resolveTierMultiplier(tier: InventoryTier | string): number {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region: string): number {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function filterActiveInventorys(stockBatches: readonly InventoryRecord[]): InventoryRecord[] {
  return stockBatches.filter((entry) => entry.active && entry.status !== "depleted");
}

export function collectInventoryWarnings(stockBatches: readonly InventoryRecord[]): string[] {
  const warnings: string[] = [];
  for (const entry of stockBatches) {
    if (!isValidInventory(entry)) {
      warnings.push(`Invalid record ${entry?.id ?? "unknown"}`);
    } else if (entry.onHand > 1000) {
      warnings.push(`High volume detected on ${entry.id}`);
    }
  }
  return warnings;
}

export function computeAdjustedEntry(stockBatch: InventoryRecord): number {
  const base = computeBaseValue(stockBatch);
  if (base <= 0) {
    return 0;
  }
  const discounted = base * resolveTierMultiplier(stockBatch.tier);
  const surcharge = discounted * resolveRegionRate(stockBatch.region);
  return roundMetric(discounted + surcharge);
}

export function groupByRegion(stockBatches: readonly InventoryRecord[]): Record<string, InventoryRecord[]> {
  const grouped: Record<string, InventoryRecord[]> = {};
  for (const entry of stockBatches) {
    const key = entry.region || "east";
    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(entry);
  }
  return grouped;
}

export function rankTopInventorys(stockBatches: readonly InventoryRecord[], limit = 5): InventoryRecord[] {
  return [...stockBatches]
    .filter((entry) => isValidInventory(entry))
    .sort((a, b) => computeBaseValue(b) - computeBaseValue(a))
    .slice(0, Math.max(1, limit));
}

export function calculatePercentile(stockBatches: readonly InventoryRecord[], ratio = 0.9): number {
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

export function buildRegionBreakdown(stockBatches: readonly InventoryRecord[]): Record<string, InventorySummary> {
  const grouped = groupByRegion(stockBatches);
  const breakdown: Record<string, InventorySummary> = {};
  for (const [region, list] of Object.entries(grouped)) {
    breakdown[region] = summarizeInventorys(list);
  }
  return breakdown;
}

export function detectStatusCounts(stockBatches: readonly InventoryRecord[]): Record<string, number> {
  const counts: Record<string, number> = {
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

export function paginateInventorys(stockBatches: readonly InventoryRecord[], page = 1, pageSize = 20) {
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

export function summarizeInventorys(stockBatches: readonly InventoryRecord[], options: { regionFactor?: boolean; tier?: string } = {}): InventorySummary {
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
  private records: InventoryRecord[] = [];
  private readonly defaultRegion: string;

  constructor(initial: readonly InventoryRecord[] = [], defaultRegion: string = "east") {
    this.records = initial.filter((entry) => isValidInventory(entry));
    this.defaultRegion = defaultRegion;
  }

  add(entry: InventoryRecord): boolean {
    if (!isValidInventory(entry)) {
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

  getActive(): InventoryRecord[] {
    return this.records.filter((entry) => entry.active && entry.status !== "depleted");
  }

  getSummary(): InventorySummary {
    return summarizeInventorys(this.records);
  }
}

export class InventoryReportBuilder {
  private readonly service: InventoryService;

  constructor(service: InventoryService) {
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
