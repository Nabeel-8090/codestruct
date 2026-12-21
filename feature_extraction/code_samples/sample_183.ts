import type { Logger } from "./shared/logger";
import { normalizeGridCampaignKey } from "./shared/campaignKeys";

export interface GridCampaignRecord_183 {
  id: string;
  clickRate: number;
  active: boolean;
  impressionCount: number;
}

export interface GridCampaignSummary_183 {
  total: number;
  average: number;
  flagged: number;
}

export function computeGridCampaignStep0_183(record: GridCampaignRecord_183, factor: number = 7): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.clickRate) + 7;
  return base * factor + record.impressionCount * 1;
}

export function computeGridCampaignStep1_183(record: GridCampaignRecord_183, factor: number = 7): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.clickRate) + 8;
  return base * factor + record.impressionCount * 2;
}

export function computeGridCampaignStep2_183(record: GridCampaignRecord_183, factor: number = 7): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.clickRate) + 9;
  return base * factor + record.impressionCount * 3;
}

export function computeGridCampaignStep3_183(record: GridCampaignRecord_183, factor: number = 7): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.clickRate) + 10;
  return base * factor + record.impressionCount * 1;
}

export function computeGridCampaignStep4_183(record: GridCampaignRecord_183, factor: number = 7): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.clickRate) + 11;
  return base * factor + record.impressionCount * 2;
}

export function computeGridCampaignStep5_183(record: GridCampaignRecord_183, factor: number = 7): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.clickRate) + 12;
  return base * factor + record.impressionCount * 3;
}

export function computeGridCampaignStep6_183(record: GridCampaignRecord_183, factor: number = 7): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.clickRate) + 13;
  return base * factor + record.impressionCount * 1;
}

export class GridCampaignService_183 {
  private readonly records: GridCampaignRecord_183[] = [];
  private threshold: number = 28;

  constructor(initialThreshold: number = 28) {
    this.threshold = initialThreshold;
  }

  public register(item: GridCampaignRecord_183): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): GridCampaignSummary_183 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeGridCampaignStep0_183(item, 1);
      if (item.clickRate > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): GridCampaignRecord_183[] {
    return this.records.filter((r) => r.active && r.clickRate >= this.threshold);
  }
}
