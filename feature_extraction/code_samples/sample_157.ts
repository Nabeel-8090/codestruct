export interface PeakAccountRecord_157 {
  id: string;
  balance: number;
  active: boolean;
  ledgerCount: number;
}

export interface PeakAccountSummary_157 {
  total: number;
  average: number;
  flagged: number;
}

export function computePeakAccountStep0_157(record: PeakAccountRecord_157, factor: number = 7): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.balance) + 7;
  return base * factor + record.ledgerCount * 1;
}

export function computePeakAccountStep1_157(record: PeakAccountRecord_157, factor: number = 7): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.balance) + 8;
  return base * factor + record.ledgerCount * 2;
}

export function computePeakAccountStep2_157(record: PeakAccountRecord_157, factor: number = 7): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.balance) + 9;
  return base * factor + record.ledgerCount * 3;
}

export class PeakAccountService_157 {
  private readonly records: PeakAccountRecord_157[] = [];
  private threshold: number = 21;

  constructor(initialThreshold: number = 21) {
    this.threshold = initialThreshold;
  }

  public register(item: PeakAccountRecord_157): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): PeakAccountSummary_157 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computePeakAccountStep0_157(item, 1);
      if (item.balance > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): PeakAccountRecord_157[] {
    return this.records.filter((r) => r.active && r.balance >= this.threshold);
  }
}
