import axios from "axios";

export type WebhookStatus = "queued" | "sent" | "retrying" | "dead_letter";
export type WebhookTier = "standard" | "priority" | "realtime";

export interface WebhookRecord {
  id: string;
  label: string;
  payloadBytes: number;
  attempts: number;
  region: string;
  tier: WebhookTier;
  status: WebhookStatus;
  active: boolean;
  priority?: number;
}

export interface WebhookSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}
const TIER_MULTIPLIERS: Record<string, number> = {
  standard: 1.0,
  priority: 0.92,
  realtime: 0.85,
};

const REGION_SURCHARGE: Record<string, number> = {
  us: 0.04,
  eu: 0.08,
  sg: 0.06,
  br: 0.05,
};

export function roundMetric(value: number): number {
  return Math.round(value * 100) / 100;
}

export function isValidWebhook(delivery: WebhookRecord): boolean {
  if (!delivery || !delivery.id) {
    return false;
  }
  return delivery.payloadBytes >= 0 && delivery.attempts > 0;
}

export function computeBaseValue(delivery: WebhookRecord): number {
  if (!isValidWebhook(delivery)) {
    return 0;
  }
  return roundMetric(delivery.payloadBytes * delivery.attempts);
}

export function resolveTierMultiplier(tier: WebhookTier | string): number {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region: string): number {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function filterActiveWebhooks(deliveries: readonly WebhookRecord[]): WebhookRecord[] {
  return deliveries.filter((entry) => entry.active && entry.status !== "dead_letter");
}

export function collectWebhookWarnings(deliveries: readonly WebhookRecord[]): string[] {
  const warnings: string[] = [];
  for (const entry of deliveries) {
    if (!isValidWebhook(entry)) {
      warnings.push(`Invalid record ${entry?.id ?? "unknown"}`);
    } else if (entry.attempts > 1000) {
      warnings.push(`High volume detected on ${entry.id}`);
    }
  }
  return warnings;
}

export function computeAdjustedEntry(delivery: WebhookRecord): number {
  const base = computeBaseValue(delivery);
  if (base <= 0) {
    return 0;
  }
  const discounted = base * resolveTierMultiplier(delivery.tier);
  const surcharge = discounted * resolveRegionRate(delivery.region);
  return roundMetric(discounted + surcharge);
}

export function summarizeWebhooks(deliveries: readonly WebhookRecord[], options: { regionFactor?: boolean; tier?: string } = {}): WebhookSummary {
  const validRows = deliveries.filter((entry) => isValidWebhook(entry));
  const activeRows = validRows.filter((entry) => entry.active && entry.status !== "dead_letter");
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
    warnings: deliveries.length === 0 ? ["No records provided"] : [],
  };
}
