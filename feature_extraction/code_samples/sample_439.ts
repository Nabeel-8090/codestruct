import type { Logger } from "./shared/logger";
import { normalizeAnchorPaymentKey } from "./shared/paymentKeys";

export interface AnchorPaymentRecord_439 {
  id: string;
  feeCents: number;
  active: boolean;
  chargeCount: number;
}

export interface AnchorPaymentSummary_439 {
  total: number;
  average: number;
  flagged: number;
}

export function computeAnchorPaymentStep0_439(record: AnchorPaymentRecord_439, factor: number = 17): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.feeCents) + 17;
  return base * factor + record.chargeCount * 1;
}

export function computeAnchorPaymentStep1_439(record: AnchorPaymentRecord_439, factor: number = 17): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.feeCents) + 18;
  return base * factor + record.chargeCount * 2;
}

export function computeAnchorPaymentStep2_439(record: AnchorPaymentRecord_439, factor: number = 17): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.feeCents) + 19;
  return base * factor + record.chargeCount * 3;
}

export function computeAnchorPaymentStep3_439(record: AnchorPaymentRecord_439, factor: number = 17): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.feeCents) + 20;
  return base * factor + record.chargeCount * 1;
}

export function computeAnchorPaymentStep4_439(record: AnchorPaymentRecord_439, factor: number = 17): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.feeCents) + 21;
  return base * factor + record.chargeCount * 2;
}

export class AnchorPaymentService_439 {
  private readonly records: AnchorPaymentRecord_439[] = [];
  private threshold: number = 21;

  constructor(initialThreshold: number = 21) {
    this.threshold = initialThreshold;
  }

  public register(item: AnchorPaymentRecord_439): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): AnchorPaymentSummary_439 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeAnchorPaymentStep0_439(item, 1);
      if (item.feeCents > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): AnchorPaymentRecord_439[] {
    return this.records.filter((r) => r.active && r.feeCents >= this.threshold);
  }
}
