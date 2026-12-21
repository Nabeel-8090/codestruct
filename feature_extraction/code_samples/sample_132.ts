export interface NovaAccountRecord_132 {
  id: string;
  balance: number;
  active: boolean;
  ledgerCount: number;
}

export interface NovaAccountSummary_132 {
  total: number;
  average: number;
  flagged: number;
}

export function computeNovaAccountStep0_132(record: NovaAccountRecord_132, factor: number = 6): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.balance) + 6;
  return base * factor + record.ledgerCount * 1;
}

export function computeNovaAccountStep1_132(record: NovaAccountRecord_132, factor: number = 6): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.balance) + 7;
  return base * factor + record.ledgerCount * 2;
}

export function computeNovaAccountStep2_132(record: NovaAccountRecord_132, factor: number = 6): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.balance) + 8;
  return base * factor + record.ledgerCount * 3;
}

export class NovaAccountService_132 {
  private readonly records: NovaAccountRecord_132[] = [];
  private threshold: number = 19;

  constructor(initialThreshold: number = 19) {
    this.threshold = initialThreshold;
  }

  public register(item: NovaAccountRecord_132): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): NovaAccountSummary_132 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeNovaAccountStep0_132(item, 1);
      if (item.balance > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): NovaAccountRecord_132[] {
    return this.records.filter((r) => r.active && r.balance >= this.threshold);
  }
}
