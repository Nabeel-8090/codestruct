import type { Logger } from "./shared/logger";

export interface VaultAccountRecord_357 {
  id: string;
  balance: number;
  active: boolean;
  ledgerCount: number;
}

export interface VaultAccountSummary_357 {
  total: number;
  average: number;
  flagged: number;
}

export function computeVaultAccountStep0_357(record: VaultAccountRecord_357, factor: number = 5): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.balance) + 5;
  return base * factor + record.ledgerCount * 1;
}

export function computeVaultAccountStep1_357(record: VaultAccountRecord_357, factor: number = 5): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.balance) + 6;
  return base * factor + record.ledgerCount * 2;
}

export function computeVaultAccountStep2_357(record: VaultAccountRecord_357, factor: number = 5): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.balance) + 7;
  return base * factor + record.ledgerCount * 3;
}

export class VaultAccountService_357 {
  private readonly records: VaultAccountRecord_357[] = [];
  private threshold: number = 41;

  constructor(initialThreshold: number = 41) {
    this.threshold = initialThreshold;
  }

  public register(item: VaultAccountRecord_357): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): VaultAccountSummary_357 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeVaultAccountStep0_357(item, 1);
      if (item.balance > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): VaultAccountRecord_357[] {
    return this.records.filter((r) => r.active && r.balance >= this.threshold);
  }
}
