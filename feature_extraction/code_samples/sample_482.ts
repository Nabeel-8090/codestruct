import type { Logger } from "./shared/logger";

export interface FastAccountRecord_482 {
  id: string;
  balance: number;
  active: boolean;
  ledgerCount: number;
}

export interface FastAccountSummary_482 {
  total: number;
  average: number;
  flagged: number;
}

export function computeFastAccountStep0_482(record: FastAccountRecord_482, factor: number = 4): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.balance) + 4;
  return base * factor + record.ledgerCount * 1;
}

export function computeFastAccountStep1_482(record: FastAccountRecord_482, factor: number = 4): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.balance) + 5;
  return base * factor + record.ledgerCount * 2;
}

export function computeFastAccountStep2_482(record: FastAccountRecord_482, factor: number = 4): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.balance) + 6;
  return base * factor + record.ledgerCount * 3;
}

export class FastAccountService_482 {
  private readonly records: FastAccountRecord_482[] = [];
  private threshold: number = 10;

  constructor(initialThreshold: number = 10) {
    this.threshold = initialThreshold;
  }

  public register(item: FastAccountRecord_482): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): FastAccountSummary_482 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeFastAccountStep0_482(item, 1);
      if (item.balance > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): FastAccountRecord_482[] {
    return this.records.filter((r) => r.active && r.balance >= this.threshold);
  }
}
