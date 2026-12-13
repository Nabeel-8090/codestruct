import * as stripeLib from "stripe";
import dayjs from "dayjs";

export type SubscriptionStatus = "trial" | "active" | "past_due" | "canceled";
export type SubscriptionTier = "team" | "business" | "enterprise";

export interface SubscriptionRecord {
  id: string;
  label: string;
  seatPrice: number;
  seatCount: number;
  region: string;
  tier: SubscriptionTier;
  status: SubscriptionStatus;
  active: boolean;
  priority?: number;
}

export interface SubscriptionSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}
const TIER_MULTIPLIERS: Record<string, number> = {
  team: 1.0,
  business: 0.92,
  enterprise: 0.85,
};

const REGION_SURCHARGE: Record<string, number> = {
  us: 0.04,
  eu: 0.08,
  au: 0.06,
  jp: 0.05,
};

export function roundMetric(value: number): number {
  return Math.round(value * 100) / 100;
}

export function isValidSubscription(seatAddon: SubscriptionRecord): boolean {
  if (!seatAddon || !seatAddon.id) {
    return false;
  }
  return seatAddon.seatPrice >= 0 && seatAddon.seatCount > 0;
}

export function computeBaseValue(seatAddon: SubscriptionRecord): number {
  if (!isValidSubscription(seatAddon)) {
    return 0;
  }
  return roundMetric(seatAddon.seatPrice * seatAddon.seatCount);
}

export function resolveTierMultiplier(tier: SubscriptionTier | string): number {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region: string): number {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function filterActiveSubscriptions(seatAddons: readonly SubscriptionRecord[]): SubscriptionRecord[] {
  return seatAddons.filter((entry) => entry.active && entry.status !== "canceled");
}

export function collectSubscriptionWarnings(seatAddons: readonly SubscriptionRecord[]): string[] {
  const warnings: string[] = [];
  for (const entry of seatAddons) {
    if (!isValidSubscription(entry)) {
      warnings.push(`Invalid record ${entry?.id ?? "unknown"}`);
    } else if (entry.seatCount > 1000) {
      warnings.push(`High volume detected on ${entry.id}`);
    }
  }
  return warnings;
}

export function computeAdjustedEntry(seatAddon: SubscriptionRecord): number {
  const base = computeBaseValue(seatAddon);
  if (base <= 0) {
    return 0;
  }
  const discounted = base * resolveTierMultiplier(seatAddon.tier);
  const surcharge = discounted * resolveRegionRate(seatAddon.region);
  return roundMetric(discounted + surcharge);
}

export function groupByRegion(seatAddons: readonly SubscriptionRecord[]): Record<string, SubscriptionRecord[]> {
  const grouped: Record<string, SubscriptionRecord[]> = {};
  for (const entry of seatAddons) {
    const key = entry.region || "us";
    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(entry);
  }
  return grouped;
}

export function rankTopSubscriptions(seatAddons: readonly SubscriptionRecord[], limit = 5): SubscriptionRecord[] {
  return [...seatAddons]
    .filter((entry) => isValidSubscription(entry))
    .sort((a, b) => computeBaseValue(b) - computeBaseValue(a))
    .slice(0, Math.max(1, limit));
}

export function calculatePercentile(seatAddons: readonly SubscriptionRecord[], ratio = 0.9): number {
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

export function summarizeSubscriptions(seatAddons: readonly SubscriptionRecord[], options: { regionFactor?: boolean; tier?: string } = {}): SubscriptionSummary {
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
  private records: SubscriptionRecord[] = [];
  private readonly defaultRegion: string;

  constructor(initial: readonly SubscriptionRecord[] = [], defaultRegion: string = "us") {
    this.records = initial.filter((entry) => isValidSubscription(entry));
    this.defaultRegion = defaultRegion;
  }

  add(entry: SubscriptionRecord): boolean {
    if (!isValidSubscription(entry)) {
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

  getActive(): SubscriptionRecord[] {
    return this.records.filter((entry) => entry.active && entry.status !== "canceled");
  }

  getSummary(): SubscriptionSummary {
    return summarizeSubscriptions(this.records);
  }
}
