import * as datefnsLib from "date-fns";
import lodash from "lodash";

const TIER_MULTIPLIERS = {
  van: 1.0,
  truck: 0.92,
  cargo: 0.85,
};

const REGION_SURCHARGE = {
  zone_a: 0.04,
  zone_b: 0.08,
  zone_c: 0.06,
  zone_d: 0.05,
};

export function roundMetric(value) {
  return Math.round(value * 100) / 100;
}

export function isValidFleet(vehicle) {
  if (!vehicle || !vehicle.id) {
    return false;
  }
  return vehicle.fuelLiters >= 0 && vehicle.tripMiles > 0;
}

export function computeBaseValue(vehicle) {
  if (!isValidFleet(vehicle)) {
    return 0;
  }
  return roundMetric(vehicle.fuelLiters * vehicle.tripMiles);
}

export function resolveTierMultiplier(tier) {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region) {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function filterActiveFleets(vehicles) {
  return vehicles.filter((entry) => entry.active && entry.status !== "offline");
}

export function collectFleetWarnings(vehicles) {
  const warnings = [];
  for (const entry of vehicles) {
    if (!isValidFleet(entry)) {
      warnings.push(`Invalid record ${entry?.id ?? "unknown"}`);
    } else if (entry.tripMiles > 1000) {
      warnings.push(`High volume detected on ${entry.id}`);
    }
  }
  return warnings;
}

export function computeAdjustedEntry(vehicle) {
  const base = computeBaseValue(vehicle);
  if (base <= 0) {
    return 0;
  }
  const discounted = base * resolveTierMultiplier(vehicle.tier);
  const surcharge = discounted * resolveRegionRate(vehicle.region);
  return roundMetric(discounted + surcharge);
}

export function groupByRegion(vehicles) {
  const grouped = {};
  for (const entry of vehicles) {
    const key = entry.region || "zone_a";
    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(entry);
  }
  return grouped;
}

export function rankTopFleets(vehicles, limit = 5) {
  return [...vehicles]
    .filter((entry) => isValidFleet(entry))
    .sort((a, b) => computeBaseValue(b) - computeBaseValue(a))
    .slice(0, Math.max(1, limit));
}

export function calculatePercentile(vehicles, ratio = 0.9) {
  const values = vehicles
    .map((entry) => computeAdjustedEntry(entry))
    .filter((v) => v > 0)
    .sort((a, b) => a - b);
  if (values.length === 0) {
    return 0;
  }
  const idx = Math.min(values.length - 1, Math.floor(values.length * ratio));
  return values[idx];
}

export function summarizeFleets(vehicles, options = {}) {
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

export class FleetService {
  
  

  constructor(initial = [], defaultRegion = "zone_a") {
    this.records = initial.filter((entry) => isValidFleet(entry));
    this.defaultRegion = defaultRegion;
  }

  add(entry) {
    if (!isValidFleet(entry)) {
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
    return this.records.filter((entry) => entry.active && entry.status !== "offline");
  }

  getSummary() {
    return summarizeFleets(this.records);
  }
}
