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
