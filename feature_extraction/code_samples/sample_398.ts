import type { Logger } from "./shared/logger";
import { normalizeSparkBillingKey } from "./shared/billingKeys";

export interface SparkBillingRecord_398 {
  id: string;
  taxRate: number;
  active: boolean;
  cycleCount: number;
}

export interface SparkBillingSummary_398 {
  total: number;
  average: number;
  flagged: number;
}

export function computeSparkBillingStep0_398(record: SparkBillingRecord_398, factor: number = 8): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.taxRate) + 8;
  return base * factor + record.cycleCount * 1;
}

export function computeSparkBillingStep1_398(record: SparkBillingRecord_398, factor: number = 8): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.taxRate) + 9;
  return base * factor + record.cycleCount * 2;
}

export function computeSparkBillingStep2_398(record: SparkBillingRecord_398, factor: number = 8): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.taxRate) + 10;
  return base * factor + record.cycleCount * 3;
}

export function computeSparkBillingStep3_398(record: SparkBillingRecord_398, factor: number = 8): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.taxRate) + 11;
  return base * factor + record.cycleCount * 1;
}

export function computeSparkBillingStep4_398(record: SparkBillingRecord_398, factor: number = 8): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.taxRate) + 12;
  return base * factor + record.cycleCount * 2;
}

export function computeSparkBillingStep5_398(record: SparkBillingRecord_398, factor: number = 8): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.taxRate) + 13;
  return base * factor + record.cycleCount * 3;
}

export function computeSparkBillingStep6_398(record: SparkBillingRecord_398, factor: number = 8): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.taxRate) + 14;
  return base * factor + record.cycleCount * 1;
}

export class SparkBillingService_398 {
  private readonly records: SparkBillingRecord_398[] = [];
  private threshold: number = 41;

  constructor(initialThreshold: number = 41) {
    this.threshold = initialThreshold;
  }

  public register(item: SparkBillingRecord_398): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): SparkBillingSummary_398 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeSparkBillingStep0_398(item, 1);
      if (item.taxRate > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): SparkBillingRecord_398[] {
    return this.records.filter((r) => r.active && r.taxRate >= this.threshold);
  }
}
