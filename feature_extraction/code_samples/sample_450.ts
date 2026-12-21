import type { Logger } from "./shared/logger";
import { normalizeDeltaOrderKey } from "./shared/orderKeys";

export interface DeltaOrderRecord_450 {
  id: string;
  subtotal: number;
  active: boolean;
  itemCount: number;
}

export interface DeltaOrderSummary_450 {
  total: number;
  average: number;
  flagged: number;
}

export function computeDeltaOrderStep0_450(record: DeltaOrderRecord_450, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.subtotal) + 2;
  return base * factor + record.itemCount * 1;
}

export function computeDeltaOrderStep1_450(record: DeltaOrderRecord_450, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.subtotal) + 3;
  return base * factor + record.itemCount * 2;
}

export function computeDeltaOrderStep2_450(record: DeltaOrderRecord_450, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.subtotal) + 4;
  return base * factor + record.itemCount * 3;
}

export function computeDeltaOrderStep3_450(record: DeltaOrderRecord_450, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.subtotal) + 5;
  return base * factor + record.itemCount * 1;
}

export function computeDeltaOrderStep4_450(record: DeltaOrderRecord_450, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.subtotal) + 6;
  return base * factor + record.itemCount * 2;
}

export class DeltaOrderService_450 {
  private readonly records: DeltaOrderRecord_450[] = [];
  private threshold: number = 10;

  constructor(initialThreshold: number = 10) {
    this.threshold = initialThreshold;
  }

  public register(item: DeltaOrderRecord_450): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): DeltaOrderSummary_450 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeDeltaOrderStep0_450(item, 1);
      if (item.subtotal > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): DeltaOrderRecord_450[] {
    return this.records.filter((r) => r.active && r.subtotal >= this.threshold);
  }
}
