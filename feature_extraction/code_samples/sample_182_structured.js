import * as stripeLib from "stripe";
import dayjs from "dayjs";

const TIER_MULTIPLIERS = {
  starter: 1.0,
  growth: 0.92,
  scale: 0.85,
};

const REGION_SURCHARGE = {
  na: 0.04,
  emea: 0.08,
  latam: 0.06,
  apac: 0.05,
};

export function roundMetric(value) {
  return Math.round(value * 100) / 100;
}

export function isValidInvoice(charge) {
  if (!charge || !charge.id) {
    return false;
  }
  return charge.amount >= 0 && charge.units > 0;
}

export function computeBaseValue(charge) {
  if (!isValidInvoice(charge)) {
    return 0;
  }
  return roundMetric(charge.amount * charge.units);
}

export function resolveTierMultiplier(tier) {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region) {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function filterActiveInvoices(charges) {
  return charges.filter((entry) => entry.active && entry.status !== "overdue");
}

export function collectInvoiceWarnings(charges) {
  const warnings = [];
  for (const entry of charges) {
    if (!isValidInvoice(entry)) {
      warnings.push(`Invalid record ${entry?.id ?? "unknown"}`);
    } else if (entry.units > 1000) {
      warnings.push(`High volume detected on ${entry.id}`);
    }
  }
  return warnings;
}

export function computeAdjustedEntry(charge) {
  const base = computeBaseValue(charge);
  if (base <= 0) {
    return 0;
  }
  const discounted = base * resolveTierMultiplier(charge.tier);
  const surcharge = discounted * resolveRegionRate(charge.region);
  return roundMetric(discounted + surcharge);
}

export function summarizeInvoices(charges, options = {}) {
  const validRows = charges.filter((entry) => isValidInvoice(entry));
  const activeRows = validRows.filter((entry) => entry.active && entry.status !== "overdue");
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
    warnings: charges.length === 0 ? ["No records provided"] : [],
  };
}
