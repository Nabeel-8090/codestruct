import * as decimaljsLib from "decimal.js";
import * as datefnsLib from "date-fns";

const TIER_MULTIPLIERS = {
  hourly: 1.0,
  salaried: 0.92,
  contractor: 0.85,
};

const REGION_SURCHARGE = {
  us_ca: 0.04,
  us_ny: 0.08,
  uk: 0.06,
  de: 0.05,
};

export function roundMetric(value) {
  return Math.round(value * 100) / 100;
}

export function isValidPayroll(shiftEntry) {
  if (!shiftEntry || !shiftEntry.id) {
    return false;
  }
  return shiftEntry.hourlyRate >= 0 && shiftEntry.hoursWorked > 0;
}

export function computeBaseValue(shiftEntry) {
  if (!isValidPayroll(shiftEntry)) {
    return 0;
  }
  return roundMetric(shiftEntry.hourlyRate * shiftEntry.hoursWorked);
}

export function resolveTierMultiplier(tier) {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region) {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function summarizePayrolls(shiftEntries, options = {}) {
  const validRows = shiftEntries.filter((entry) => isValidPayroll(entry));
  const activeRows = validRows.filter((entry) => entry.active && entry.status !== "held");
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
    warnings: shiftEntries.length === 0 ? ["No records provided"] : [],
  };
}
