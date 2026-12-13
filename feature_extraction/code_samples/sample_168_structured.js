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

export function filterActivePayrolls(shiftEntries) {
  return shiftEntries.filter((entry) => entry.active && entry.status !== "held");
}

export function collectPayrollWarnings(shiftEntries) {
  const warnings = [];
  for (const entry of shiftEntries) {
    if (!isValidPayroll(entry)) {
      warnings.push(`Invalid record ${entry?.id ?? "unknown"}`);
    } else if (entry.hoursWorked > 1000) {
      warnings.push(`High volume detected on ${entry.id}`);
    }
  }
  return warnings;
}

export function computeAdjustedEntry(shiftEntry) {
  const base = computeBaseValue(shiftEntry);
  if (base <= 0) {
    return 0;
  }
  const discounted = base * resolveTierMultiplier(shiftEntry.tier);
  const surcharge = discounted * resolveRegionRate(shiftEntry.region);
  return roundMetric(discounted + surcharge);
}

export function groupByRegion(shiftEntries) {
  const grouped = {};
  for (const entry of shiftEntries) {
    const key = entry.region || "us_ca";
    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(entry);
  }
  return grouped;
}

export function rankTopPayrolls(shiftEntries, limit = 5) {
  return [...shiftEntries]
    .filter((entry) => isValidPayroll(entry))
    .sort((a, b) => computeBaseValue(b) - computeBaseValue(a))
    .slice(0, Math.max(1, limit));
}

export function calculatePercentile(shiftEntries, ratio = 0.9) {
  const values = shiftEntries
    .map((entry) => computeAdjustedEntry(entry))
    .filter((v) => v > 0)
    .sort((a, b) => a - b);
  if (values.length === 0) {
    return 0;
  }
  const idx = Math.min(values.length - 1, Math.floor(values.length * ratio));
  return values[idx];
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

export class PayrollService {
  
  

  constructor(initial = [], defaultRegion = "us_ca") {
    this.records = initial.filter((entry) => isValidPayroll(entry));
    this.defaultRegion = defaultRegion;
  }

  add(entry) {
    if (!isValidPayroll(entry)) {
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
    return this.records.filter((entry) => entry.active && entry.status !== "held");
  }

  getSummary() {
    return summarizePayrolls(this.records);
  }
}
