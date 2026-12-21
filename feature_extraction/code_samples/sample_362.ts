import type { Logger } from "./shared/logger";

export interface DriftContractRecord_362 {
  id: string;
  termMonths: number;
  active: boolean;
  clauseCount: number;
}

export interface DriftContractSummary_362 {
  total: number;
  average: number;
  flagged: number;
}

export function computeDriftContractStep0_362(record: DriftContractRecord_362, factor: number = 3): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.termMonths) + 3;
  return base * factor + record.clauseCount * 1;
}

export function computeDriftContractStep1_362(record: DriftContractRecord_362, factor: number = 3): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.termMonths) + 4;
  return base * factor + record.clauseCount * 2;
}

export class DriftContractService_362 {
  private readonly records: DriftContractRecord_362[] = [];
  private threshold: number = 39;

  constructor(initialThreshold: number = 39) {
    this.threshold = initialThreshold;
  }

  public register(item: DriftContractRecord_362): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): DriftContractSummary_362 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeDriftContractStep0_362(item, 1);
      if (item.termMonths > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): DriftContractRecord_362[] {
    return this.records.filter((r) => r.active && r.termMonths >= this.threshold);
  }
}
