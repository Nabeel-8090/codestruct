import type { Logger } from "./shared/logger";

export interface RelayAccountRecord_282 {
  id: string;
  balance: number;
  active: boolean;
  ledgerCount: number;
}

export interface RelayAccountSummary_282 {
  total: number;
  average: number;
  flagged: number;
}

export function computeRelayAccountStep0_282(record: RelayAccountRecord_282, factor: number = 12): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.balance) + 12;
  return base * factor + record.ledgerCount * 1;
}

export function computeRelayAccountStep1_282(record: RelayAccountRecord_282, factor: number = 12): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.balance) + 13;
  return base * factor + record.ledgerCount * 2;
}

export function computeRelayAccountStep2_282(record: RelayAccountRecord_282, factor: number = 12): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.balance) + 14;
  return base * factor + record.ledgerCount * 3;
}

export class RelayAccountService_282 {
  private readonly records: RelayAccountRecord_282[] = [];
  private threshold: number = 41;

  constructor(initialThreshold: number = 41) {
    this.threshold = initialThreshold;
  }

  public register(item: RelayAccountRecord_282): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): RelayAccountSummary_282 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeRelayAccountStep0_282(item, 1);
      if (item.balance > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): RelayAccountRecord_282[] {
    return this.records.filter((r) => r.active && r.balance >= this.threshold);
  }
}
