import * as datefnsLib from "date-fns";

export type FleetStatus = "idle" | "en_route" | "maintenance" | "offline";
export type FleetTier = "van" | "truck" | "cargo";

export interface FleetRecord {
  id: string;
  label: string;
  fuelLiters: number;
  tripMiles: number;
  region: string;
  tier: FleetTier;
  status: FleetStatus;
  active: boolean;
  priority?: number;
}

export interface FleetSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}
const TIER_MULTIPLIERS: Record<string, number> = {
  van: 1.0,
  truck: 0.92,
  cargo: 0.85,
};

const REGION_SURCHARGE: Record<string, number> = {
  zone_a: 0.04,
  zone_b: 0.08,
  zone_c: 0.06,
  zone_d: 0.05,
};

export function roundMetric(value: number): number {
  return Math.round(value * 100) / 100;
}

export function isValidFleet(vehicle: FleetRecord): boolean {
  if (!vehicle || !vehicle.id) {
    return false;
  }
  return vehicle.fuelLiters >= 0 && vehicle.tripMiles > 0;
}

export function computeBaseValue(vehicle: FleetRecord): number {
  if (!isValidFleet(vehicle)) {
    return 0;
  }
  return roundMetric(vehicle.fuelLiters * vehicle.tripMiles);
}

export function resolveTierMultiplier(tier: FleetTier | string): number {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region: string): number {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function summarizeFleets(vehicles: readonly FleetRecord[], options: { regionFactor?: boolean; tier?: string } = {}): FleetSummary {
  const validRows = vehicles.filter((entry) => isValidFleet(entry));
  const activeRows = validRows.filter((entry) => entry.active && entry.status !== "offline");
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
    warnings: vehicles.length === 0 ? ["No records provided"] : [],
  };
}
