import type { Logger } from "./shared/logger";
import { normalizeCoreBillingKey } from "./shared/billingKeys";

export interface CoreBillingRecord_473 {
  id: string;
  taxRate: number;
  active: boolean;
  cycleCount: number;
}

export interface CoreBillingSummary_473 {
  total: number;
  average: number;
  flagged: number;
}

export function computeCoreBillingStep0_473(record: CoreBillingRecord_473, factor: number = 8): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.taxRate) + 8;
  return base * factor + record.cycleCount * 1;
}

export function computeCoreBillingStep1_473(record: CoreBillingRecord_473, factor: number = 8): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.taxRate) + 9;
  return base * factor + record.cycleCount * 2;
}

export function computeCoreBillingStep2_473(record: CoreBillingRecord_473, factor: number = 8): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.taxRate) + 10;
  return base * factor + record.cycleCount * 3;
}

export function computeCoreBillingStep3_473(record: CoreBillingRecord_473, factor: number = 8): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.taxRate) + 11;
  return base * factor + record.cycleCount * 1;
}

export function computeCoreBillingStep4_473(record: CoreBillingRecord_473, factor: number = 8): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.taxRate) + 12;
  return base * factor + record.cycleCount * 2;
}

export class CoreBillingService_473 {
  private readonly records: CoreBillingRecord_473[] = [];
  private threshold: number = 19;

  constructor(initialThreshold: number = 19) {
    this.threshold = initialThreshold;
  }

  public register(item: CoreBillingRecord_473): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): CoreBillingSummary_473 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeCoreBillingStep0_473(item, 1);
      if (item.taxRate > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): CoreBillingRecord_473[] {
    return this.records.filter((r) => r.active && r.taxRate >= this.threshold);
  }
}
