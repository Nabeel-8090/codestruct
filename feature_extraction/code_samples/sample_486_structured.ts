import axios from "axios";

export type ShipmentStatus = "queued" | "in_transit" | "customs" | "delivered";
export type ShipmentTier = "ground" | "air" | "priority";

export interface ShipmentRecord {
  id: string;
  label: string;
  weightKg: number;
  boxes: number;
  region: string;
  tier: ShipmentTier;
  status: ShipmentStatus;
  active: boolean;
  priority?: number;
}

export interface ShipmentSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}
const TIER_MULTIPLIERS: Record<string, number> = {
  ground: 1.0,
  air: 0.92,
  priority: 0.85,
};

const REGION_SURCHARGE: Record<string, number> = {
  domestic: 0.04,
  canada: 0.08,
  eu: 0.06,
  asia: 0.05,
};

export function roundMetric(value: number): number {
  return Math.round(value * 100) / 100;
}

export function isValidShipment(parcel: ShipmentRecord): boolean {
  if (!parcel || !parcel.id) {
    return false;
  }
  return parcel.weightKg >= 0 && parcel.boxes > 0;
}

export function computeBaseValue(parcel: ShipmentRecord): number {
  if (!isValidShipment(parcel)) {
    return 0;
  }
  return roundMetric(parcel.weightKg * parcel.boxes);
}

export function resolveTierMultiplier(tier: ShipmentTier | string): number {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region: string): number {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function filterActiveShipments(parcels: readonly ShipmentRecord[]): ShipmentRecord[] {
  return parcels.filter((entry) => entry.active && entry.status !== "delivered");
}

export function collectShipmentWarnings(parcels: readonly ShipmentRecord[]): string[] {
  const warnings: string[] = [];
  for (const entry of parcels) {
    if (!isValidShipment(entry)) {
      warnings.push(`Invalid record ${entry?.id ?? "unknown"}`);
    } else if (entry.boxes > 1000) {
      warnings.push(`High volume detected on ${entry.id}`);
    }
  }
  return warnings;
}

export function computeAdjustedEntry(parcel: ShipmentRecord): number {
  const base = computeBaseValue(parcel);
  if (base <= 0) {
    return 0;
  }
  const discounted = base * resolveTierMultiplier(parcel.tier);
  const surcharge = discounted * resolveRegionRate(parcel.region);
  return roundMetric(discounted + surcharge);
}

export function summarizeShipments(parcels: readonly ShipmentRecord[], options: { regionFactor?: boolean; tier?: string } = {}): ShipmentSummary {
  const validRows = parcels.filter((entry) => isValidShipment(entry));
  const activeRows = validRows.filter((entry) => entry.active && entry.status !== "delivered");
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
    warnings: parcels.length === 0 ? ["No records provided"] : [],
  };
}
