import dayjs from "dayjs";

export type CampaignStatus = "paused" | "active" | "capped" | "ended";
export type CampaignTier = "local" | "regional" | "global";

export interface CampaignRecord {
  id: string;
  label: string;
  bidCents: number;
  impressions: number;
  region: string;
  tier: CampaignTier;
  status: CampaignStatus;
  active: boolean;
  priority?: number;
}

export interface CampaignSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}
const TIER_MULTIPLIERS: Record<string, number> = {
  local: 1.0,
  regional: 0.92,
  global: 0.85,
};

const REGION_SURCHARGE: Record<string, number> = {
  search: 0.04,
  social: 0.08,
  video: 0.06,
  native: 0.05,
};

export function roundMetric(value: number): number {
  return Math.round(value * 100) / 100;
}

export function isValidCampaign(adSlot: CampaignRecord): boolean {
  if (!adSlot || !adSlot.id) {
    return false;
  }
  return adSlot.bidCents >= 0 && adSlot.impressions > 0;
}

export function computeBaseValue(adSlot: CampaignRecord): number {
  if (!isValidCampaign(adSlot)) {
    return 0;
  }
  return roundMetric(adSlot.bidCents * adSlot.impressions);
}

export function resolveTierMultiplier(tier: CampaignTier | string): number {
  return TIER_MULTIPLIERS[tier] ?? 1.0;
}

export function resolveRegionRate(region: string): number {
  return REGION_SURCHARGE[region] ?? 0.05;
}

export function filterActiveCampaigns(adSlots: readonly CampaignRecord[]): CampaignRecord[] {
  return adSlots.filter((entry) => entry.active && entry.status !== "ended");
}

export function collectCampaignWarnings(adSlots: readonly CampaignRecord[]): string[] {
  const warnings: string[] = [];
  for (const entry of adSlots) {
    if (!isValidCampaign(entry)) {
      warnings.push(`Invalid record ${entry?.id ?? "unknown"}`);
    } else if (entry.impressions > 1000) {
      warnings.push(`High volume detected on ${entry.id}`);
    }
  }
  return warnings;
}

export function computeAdjustedEntry(adSlot: CampaignRecord): number {
  const base = computeBaseValue(adSlot);
  if (base <= 0) {
    return 0;
  }
  const discounted = base * resolveTierMultiplier(adSlot.tier);
  const surcharge = discounted * resolveRegionRate(adSlot.region);
  return roundMetric(discounted + surcharge);
}

export function groupByRegion(adSlots: readonly CampaignRecord[]): Record<string, CampaignRecord[]> {
  const grouped: Record<string, CampaignRecord[]> = {};
  for (const entry of adSlots) {
    const key = entry.region || "search";
    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(entry);
  }
  return grouped;
}

export function rankTopCampaigns(adSlots: readonly CampaignRecord[], limit = 5): CampaignRecord[] {
  return [...adSlots]
    .filter((entry) => isValidCampaign(entry))
    .sort((a, b) => computeBaseValue(b) - computeBaseValue(a))
    .slice(0, Math.max(1, limit));
}

export function calculatePercentile(adSlots: readonly CampaignRecord[], ratio = 0.9): number {
  const values = adSlots
    .map((entry) => computeAdjustedEntry(entry))
    .filter((v) => v > 0)
    .sort((a, b) => a - b);
  if (values.length === 0) {
    return 0;
  }
  const idx = Math.min(values.length - 1, Math.floor(values.length * ratio));
  return values[idx];
}

export function summarizeCampaigns(adSlots: readonly CampaignRecord[], options: { regionFactor?: boolean; tier?: string } = {}): CampaignSummary {
  const validRows = adSlots.filter((entry) => isValidCampaign(entry));
  const activeRows = validRows.filter((entry) => entry.active && entry.status !== "ended");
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
    warnings: adSlots.length === 0 ? ["No records provided"] : [],
  };
}

export class CampaignService {
  private records: CampaignRecord[] = [];
  private readonly defaultRegion: string;

  constructor(initial: readonly CampaignRecord[] = [], defaultRegion: string = "search") {
    this.records = initial.filter((entry) => isValidCampaign(entry));
    this.defaultRegion = defaultRegion;
  }

  add(entry: CampaignRecord): boolean {
    if (!isValidCampaign(entry)) {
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

  getActive(): CampaignRecord[] {
    return this.records.filter((entry) => entry.active && entry.status !== "ended");
  }

  getSummary(): CampaignSummary {
    return summarizeCampaigns(this.records);
  }
}
