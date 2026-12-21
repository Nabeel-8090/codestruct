import type { Logger } from "./shared/logger";

export interface VaultCampaignRecord_358 {
  id: string;
  clickRate: number;
  active: boolean;
  impressionCount: number;
}

export interface VaultCampaignSummary_358 {
  total: number;
  average: number;
  flagged: number;
}

export function computeVaultCampaignStep0_358(record: VaultCampaignRecord_358, factor: number = 18): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.clickRate) + 18;
  return base * factor + record.impressionCount * 1;
}

export function computeVaultCampaignStep1_358(record: VaultCampaignRecord_358, factor: number = 18): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.clickRate) + 19;
  return base * factor + record.impressionCount * 2;
}
