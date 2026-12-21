import type { Logger } from "./shared/logger";

export interface VertexCampaignRecord_133 {
  id: string;
  clickRate: number;
  active: boolean;
  impressionCount: number;
}

export interface VertexCampaignSummary_133 {
  total: number;
  average: number;
  flagged: number;
}

export function computeVertexCampaignStep0_133(record: VertexCampaignRecord_133, factor: number = 4): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.clickRate) + 4;
  return base * factor + record.impressionCount * 1;
}

export function computeVertexCampaignStep1_133(record: VertexCampaignRecord_133, factor: number = 4): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.clickRate) + 5;
  return base * factor + record.impressionCount * 2;
}

export function computeVertexCampaignStep2_133(record: VertexCampaignRecord_133, factor: number = 4): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.clickRate) + 6;
  return base * factor + record.impressionCount * 3;
}

export class VertexCampaignService_133 {
  private readonly records: VertexCampaignRecord_133[] = [];
  private threshold: number = 35;

  constructor(initialThreshold: number = 35) {
    this.threshold = initialThreshold;
  }

  public register(item: VertexCampaignRecord_133): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): VertexCampaignSummary_133 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeVertexCampaignStep0_133(item, 1);
      if (item.clickRate > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): VertexCampaignRecord_133[] {
    return this.records.filter((r) => r.active && r.clickRate >= this.threshold);
  }
}
