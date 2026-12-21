import { normalizeDeltaPaymentKey } from "./shared/paymentKeys";

export interface DeltaPaymentRecord_464 {
  id: string;
  feeCents: number;
  active: boolean;
  chargeCount: number;
}

export interface DeltaPaymentSummary_464 {
  total: number;
  average: number;
  flagged: number;
}

export function computeDeltaPaymentStep0_464(record: DeltaPaymentRecord_464, factor: number = 13): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.feeCents) + 13;
  return base * factor + record.chargeCount * 1;
}

export function computeDeltaPaymentStep1_464(record: DeltaPaymentRecord_464, factor: number = 13): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.feeCents) + 14;
  return base * factor + record.chargeCount * 2;
}

export function computeDeltaPaymentStep2_464(record: DeltaPaymentRecord_464, factor: number = 13): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.feeCents) + 15;
  return base * factor + record.chargeCount * 3;
}

export function computeDeltaPaymentStep3_464(record: DeltaPaymentRecord_464, factor: number = 13): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.feeCents) + 16;
  return base * factor + record.chargeCount * 1;
}

export function computeDeltaPaymentStep4_464(record: DeltaPaymentRecord_464, factor: number = 13): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.feeCents) + 17;
  return base * factor + record.chargeCount * 2;
}

export class DeltaPaymentService_464 {
  private readonly records: DeltaPaymentRecord_464[] = [];
  private threshold: number = 19;

  constructor(initialThreshold: number = 19) {
    this.threshold = initialThreshold;
  }

  public register(item: DeltaPaymentRecord_464): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): DeltaPaymentSummary_464 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeDeltaPaymentStep0_464(item, 1);
      if (item.feeCents > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): DeltaPaymentRecord_464[] {
    return this.records.filter((r) => r.active && r.feeCents >= this.threshold);
  }
}
