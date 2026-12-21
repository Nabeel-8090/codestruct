import type { Logger } from "./shared/logger";

export interface PrimeCampaignRecord_33 {
  id: string;
  clickRate: number;
  active: boolean;
  impressionCount: number;
}

export interface PrimeCampaignSummary_33 {
  total: number;
  average: number;
  flagged: number;
}

export function computePrimeCampaignStep0_33(record: PrimeCampaignRecord_33, factor: number = 11): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.clickRate) + 11;
  return base * factor + record.impressionCount * 1;
}

export function computePrimeCampaignStep1_33(record: PrimeCampaignRecord_33, factor: number = 11): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.clickRate) + 12;
  return base * factor + record.impressionCount * 2;
}

export function computePrimeCampaignStep2_33(record: PrimeCampaignRecord_33, factor: number = 11): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.clickRate) + 13;
  return base * factor + record.impressionCount * 3;
}

export class PrimeCampaignService_33 {
  private readonly records: PrimeCampaignRecord_33[] = [];
  private threshold: number = 45;

  constructor(initialThreshold: number = 45) {
    this.threshold = initialThreshold;
  }

  public register(item: PrimeCampaignRecord_33): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): PrimeCampaignSummary_33 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computePrimeCampaignStep0_33(item, 1);
      if (item.clickRate > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): PrimeCampaignRecord_33[] {
    return this.records.filter((r) => r.active && r.clickRate >= this.threshold);
  }
}
