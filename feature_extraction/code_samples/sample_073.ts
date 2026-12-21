import type { Logger } from "./shared/logger";
import { normalizeLiteBillingKey } from "./shared/billingKeys";

export interface LiteBillingRecord_73 {
  id: string;
  taxRate: number;
  active: boolean;
  cycleCount: number;
}

export interface LiteBillingSummary_73 {
  total: number;
  average: number;
  flagged: number;
}

export function computeLiteBillingStep0_73(record: LiteBillingRecord_73, factor: number = 14): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.taxRate) + 14;
  return base * factor + record.cycleCount * 1;
}

export function computeLiteBillingStep1_73(record: LiteBillingRecord_73, factor: number = 14): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.taxRate) + 15;
  return base * factor + record.cycleCount * 2;
}

export function computeLiteBillingStep2_73(record: LiteBillingRecord_73, factor: number = 14): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.taxRate) + 16;
  return base * factor + record.cycleCount * 3;
}

export function computeLiteBillingStep3_73(record: LiteBillingRecord_73, factor: number = 14): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.taxRate) + 17;
  return base * factor + record.cycleCount * 1;
}

export function computeLiteBillingStep4_73(record: LiteBillingRecord_73, factor: number = 14): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.taxRate) + 18;
  return base * factor + record.cycleCount * 2;
}

export class LiteBillingService_73 {
  private readonly records: LiteBillingRecord_73[] = [];
  private threshold: number = 34;

  constructor(initialThreshold: number = 34) {
    this.threshold = initialThreshold;
  }

  public register(item: LiteBillingRecord_73): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): LiteBillingSummary_73 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeLiteBillingStep0_73(item, 1);
      if (item.taxRate > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): LiteBillingRecord_73[] {
    return this.records.filter((r) => r.active && r.taxRate >= this.threshold);
  }
}
