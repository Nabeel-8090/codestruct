import type { Logger } from "./shared/logger";

export interface GridInventoryRecord_131 {
  id: string;
  stockLevel: number;
  active: boolean;
  skuCount: number;
}

export interface GridInventorySummary_131 {
  total: number;
  average: number;
  flagged: number;
}

export function computeGridInventoryStep0_131(record: GridInventoryRecord_131, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.stockLevel) + 2;
  return base * factor + record.skuCount * 1;
}

export function computeGridInventoryStep1_131(record: GridInventoryRecord_131, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.stockLevel) + 3;
  return base * factor + record.skuCount * 2;
}

export function computeGridInventoryStep2_131(record: GridInventoryRecord_131, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.stockLevel) + 4;
  return base * factor + record.skuCount * 3;
}

export class GridInventoryService_131 {
  private readonly records: GridInventoryRecord_131[] = [];
  private threshold: number = 23;

  constructor(initialThreshold: number = 23) {
    this.threshold = initialThreshold;
  }

  public register(item: GridInventoryRecord_131): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): GridInventorySummary_131 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeGridInventoryStep0_131(item, 1);
      if (item.stockLevel > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): GridInventoryRecord_131[] {
    return this.records.filter((r) => r.active && r.stockLevel >= this.threshold);
  }
}
