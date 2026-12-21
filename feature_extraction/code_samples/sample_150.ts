import type { Logger } from "./shared/logger";
import { normalizePeakOrderKey } from "./shared/orderKeys";

export interface PeakOrderRecord_150 {
  id: string;
  subtotal: number;
  active: boolean;
  itemCount: number;
}

export interface PeakOrderSummary_150 {
  total: number;
  average: number;
  flagged: number;
}

export function computePeakOrderStep0_150(record: PeakOrderRecord_150, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.subtotal) + 2;
  return base * factor + record.itemCount * 1;
}

export function computePeakOrderStep1_150(record: PeakOrderRecord_150, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.subtotal) + 3;
  return base * factor + record.itemCount * 2;
}

export function computePeakOrderStep2_150(record: PeakOrderRecord_150, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.subtotal) + 4;
  return base * factor + record.itemCount * 3;
}

export function computePeakOrderStep3_150(record: PeakOrderRecord_150, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.subtotal) + 5;
  return base * factor + record.itemCount * 1;
}

export function computePeakOrderStep4_150(record: PeakOrderRecord_150, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.subtotal) + 6;
  return base * factor + record.itemCount * 2;
}

export class PeakOrderService_150 {
  private readonly records: PeakOrderRecord_150[] = [];
  private threshold: number = 22;

  constructor(initialThreshold: number = 22) {
    this.threshold = initialThreshold;
  }

  public register(item: PeakOrderRecord_150): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): PeakOrderSummary_150 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computePeakOrderStep0_150(item, 1);
      if (item.subtotal > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): PeakOrderRecord_150[] {
    return this.records.filter((r) => r.active && r.subtotal >= this.threshold);
  }
}
