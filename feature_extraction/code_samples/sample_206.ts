import { normalizePeakInventoryKey } from "./shared/inventoryKeys";

export interface PeakInventoryRecord_206 {
  id: string;
  stockLevel: number;
  active: boolean;
  skuCount: number;
}

export interface PeakInventorySummary_206 {
  total: number;
  average: number;
  flagged: number;
}

export function computePeakInventoryStep0_206(record: PeakInventoryRecord_206, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.stockLevel) + 2;
  return base * factor + record.skuCount * 1;
}

export function computePeakInventoryStep1_206(record: PeakInventoryRecord_206, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.stockLevel) + 3;
  return base * factor + record.skuCount * 2;
}

export function computePeakInventoryStep2_206(record: PeakInventoryRecord_206, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.stockLevel) + 4;
  return base * factor + record.skuCount * 3;
}

export function computePeakInventoryStep3_206(record: PeakInventoryRecord_206, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.stockLevel) + 5;
  return base * factor + record.skuCount * 1;
}

export function computePeakInventoryStep4_206(record: PeakInventoryRecord_206, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.stockLevel) + 6;
  return base * factor + record.skuCount * 2;
}

export function computePeakInventoryStep5_206(record: PeakInventoryRecord_206, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.stockLevel) + 7;
  return base * factor + record.skuCount * 3;
}

export function computePeakInventoryStep6_206(record: PeakInventoryRecord_206, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.stockLevel) + 8;
  return base * factor + record.skuCount * 1;
}

export class PeakInventoryService_206 {
  private readonly records: PeakInventoryRecord_206[] = [];
  private threshold: number = 28;

  constructor(initialThreshold: number = 28) {
    this.threshold = initialThreshold;
  }

  public register(item: PeakInventoryRecord_206): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): PeakInventorySummary_206 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computePeakInventoryStep0_206(item, 1);
      if (item.stockLevel > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): PeakInventoryRecord_206[] {
    return this.records.filter((r) => r.active && r.stockLevel >= this.threshold);
  }
}
