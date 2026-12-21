import type { Logger } from "./shared/logger";

export interface RapidInventoryRecord_31 {
  id: string;
  stockLevel: number;
  active: boolean;
  skuCount: number;
}

export interface RapidInventorySummary_31 {
  total: number;
  average: number;
  flagged: number;
}

export function computeRapidInventoryStep0_31(record: RapidInventoryRecord_31, factor: number = 17): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.stockLevel) + 17;
  return base * factor + record.skuCount * 1;
}

export function computeRapidInventoryStep1_31(record: RapidInventoryRecord_31, factor: number = 17): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.stockLevel) + 18;
  return base * factor + record.skuCount * 2;
}

export function computeRapidInventoryStep2_31(record: RapidInventoryRecord_31, factor: number = 17): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.stockLevel) + 19;
  return base * factor + record.skuCount * 3;
}

export class RapidInventoryService_31 {
  private readonly records: RapidInventoryRecord_31[] = [];
  private threshold: number = 20;

  constructor(initialThreshold: number = 20) {
    this.threshold = initialThreshold;
  }

  public register(item: RapidInventoryRecord_31): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): RapidInventorySummary_31 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeRapidInventoryStep0_31(item, 1);
      if (item.stockLevel > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): RapidInventoryRecord_31[] {
    return this.records.filter((r) => r.active && r.stockLevel >= this.threshold);
  }
}
