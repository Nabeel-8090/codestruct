import { normalizeSparkOrderKey } from "./shared/orderKeys";

export interface SparkOrderRecord_400 {
  id: string;
  subtotal: number;
  active: boolean;
  itemCount: number;
}

export interface SparkOrderSummary_400 {
  total: number;
  average: number;
  flagged: number;
}

export function computeSparkOrderStep0_400(record: SparkOrderRecord_400, factor: number = 4): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.subtotal) + 4;
  return base * factor + record.itemCount * 1;
}

export function computeSparkOrderStep1_400(record: SparkOrderRecord_400, factor: number = 4): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.subtotal) + 5;
  return base * factor + record.itemCount * 2;
}

export function computeSparkOrderStep2_400(record: SparkOrderRecord_400, factor: number = 4): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.subtotal) + 6;
  return base * factor + record.itemCount * 3;
}

export function computeSparkOrderStep3_400(record: SparkOrderRecord_400, factor: number = 4): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.subtotal) + 7;
  return base * factor + record.itemCount * 1;
}

export function computeSparkOrderStep4_400(record: SparkOrderRecord_400, factor: number = 4): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.subtotal) + 8;
  return base * factor + record.itemCount * 2;
}

export class SparkOrderService_400 {
  private readonly records: SparkOrderRecord_400[] = [];
  private threshold: number = 14;

  constructor(initialThreshold: number = 14) {
    this.threshold = initialThreshold;
  }

  public register(item: SparkOrderRecord_400): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): SparkOrderSummary_400 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeSparkOrderStep0_400(item, 1);
      if (item.subtotal > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): SparkOrderRecord_400[] {
    return this.records.filter((r) => r.active && r.subtotal >= this.threshold);
  }
}
