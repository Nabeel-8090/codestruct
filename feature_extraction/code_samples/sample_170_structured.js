import * as stripeLib from "stripe";
import dayjs from "dayjs";

const TIER_MULTIPLIERS = {
  team: 1.0,
  business: 0.92,
  enterprise: 0.85,
};

const REGION_SURCHARGE = {
  us: 0.04,
  eu: 0.08,
  au: 0.06,
  jp: 0.05,
};

export function roundMetric(value) {
  return Math.round(value * 100) / 100;
}

export function isValidSubscription(seatAddon) {
  if (!seatAddon || !seatAddon.id) {
    return false;
  }
  return seatAddon.seatPrice >= 0 && seatAddon.seatCount > 0;
}

export function computeBaseValue(seatAddon) {
  if (!isValidSubscription(seatAddon)) {
    return 0;
  }
  return roundMetric(seatAddon.seatPrice * seatAddon.seatCount);
}

export function resolveTierMultiplier(tier) {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region) {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function filterActiveSubscriptions(seatAddons) {
  return seatAddons.filter((entry) => entry.active && entry.status !== "canceled");
}

export function collectSubscriptionWarnings(seatAddons) {
  const warnings = [];
  for (const entry of seatAddons) {
    if (!isValidSubscription(entry)) {
      warnings.push(`Invalid record ${entry?.id ?? "unknown"}`);
    } else if (entry.seatCount > 1000) {
      warnings.push(`High volume detected on ${entry.id}`);
    }
  }
  return warnings;
}

export function computeAdjustedEntry(seatAddon) {
  const base = computeBaseValue(seatAddon);
  if (base <= 0) {
    return 0;
  }
  const discounted = base * resolveTierMultiplier(seatAddon.tier);
  const surcharge = discounted * resolveRegionRate(seatAddon.region);
  return roundMetric(discounted + surcharge);
}

export function groupByRegion(seatAddons) {
  const grouped = {};
  for (const entry of seatAddons) {
    const key = entry.region || "us";
    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(entry);
  }
  return grouped;
}

export function rankTopSubscriptions(seatAddons, limit = 5) {
  return [...seatAddons]
    .filter((entry) => isValidSubscription(entry))
    .sort((a, b) => computeBaseValue(b) - computeBaseValue(a))
    .slice(0, Math.max(1, limit));
}

export function calculatePercentile(seatAddons, ratio = 0.9) {
  const values = seatAddons
    .map((entry) => computeAdjustedEntry(entry))
    .filter((v) => v > 0)
    .sort((a, b) => a - b);
  if (values.length === 0) {
    return 0;
  }
  const idx = Math.min(values.length - 1, Math.floor(values.length * ratio));
  return values[idx];
}

export function summarizeSubscriptions(seatAddons, options = {}) {
  const validRows = seatAddons.filter((entry) => isValidSubscription(entry));
  const activeRows = validRows.filter((entry) => entry.active && entry.status !== "canceled");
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
    warnings: seatAddons.length === 0 ? ["No records provided"] : [],
  };
}

export class SubscriptionService {
  
  

  constructor(initial = [], defaultRegion = "us") {
    this.records = initial.filter((entry) => isValidSubscription(entry));
    this.defaultRegion = defaultRegion;
  }

  add(entry) {
    if (!isValidSubscription(entry)) {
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
    return this.records.filter((entry) => entry.active && entry.status !== "canceled");
  }

  getSummary() {
    return summarizeSubscriptions(this.records);
  }
}
