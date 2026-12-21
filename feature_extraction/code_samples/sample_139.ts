export interface PulsePaymentRecord_139 {
  id: string;
  feeCents: number;
  active: boolean;
  chargeCount: number;
}

export interface PulsePaymentSummary_139 {
  total: number;
  average: number;
  flagged: number;
}

export function computePulsePaymentStep0_139(record: PulsePaymentRecord_139, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.feeCents) + 2;
  return base * factor + record.chargeCount * 1;
}

export function computePulsePaymentStep1_139(record: PulsePaymentRecord_139, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.feeCents) + 3;
  return base * factor + record.chargeCount * 2;
}

export function computePulsePaymentStep2_139(record: PulsePaymentRecord_139, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.feeCents) + 4;
  return base * factor + record.chargeCount * 3;
}

export class PulsePaymentService_139 {
  private readonly records: PulsePaymentRecord_139[] = [];
  private threshold: number = 20;

  constructor(initialThreshold: number = 20) {
    this.threshold = initialThreshold;
  }

  public register(item: PulsePaymentRecord_139): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): PulsePaymentSummary_139 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computePulsePaymentStep0_139(item, 1);
      if (item.feeCents > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): PulsePaymentRecord_139[] {
    return this.records.filter((r) => r.active && r.feeCents >= this.threshold);
  }
}
