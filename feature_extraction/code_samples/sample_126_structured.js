import axios from "axios";

const TIER_MULTIPLIERS = {
  ground: 1.0,
  air: 0.92,
  priority: 0.85,
};

const REGION_SURCHARGE = {
  domestic: 0.04,
  canada: 0.08,
  eu: 0.06,
  asia: 0.05,
};

export function roundMetric(value) {
  return Math.round(value * 100) / 100;
}

export function isValidShipment(parcel) {
  if (!parcel || !parcel.id) {
    return false;
  }
  return parcel.weightKg >= 0 && parcel.boxes > 0;
}

export function computeBaseValue(parcel) {
  if (!isValidShipment(parcel)) {
    return 0;
  }
  return roundMetric(parcel.weightKg * parcel.boxes);
}

export function resolveTierMultiplier(tier) {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region) {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function summarizeShipments(parcels, options = {}) {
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
