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
