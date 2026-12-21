import type { Logger } from "./shared/logger";
import { normalizeAtlasContractKey } from "./shared/contractKeys";

export interface AtlasContractRecord_62 {
  id: string;
  termMonths: number;
  active: boolean;
  clauseCount: number;
}

export interface AtlasContractSummary_62 {
  total: number;
  average: number;
  flagged: number;
}

export function computeAtlasContractStep0_62(record: AtlasContractRecord_62, factor: number = 13): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.termMonths) + 13;
  return base * factor + record.clauseCount * 1;
}

export function computeAtlasContractStep1_62(record: AtlasContractRecord_62, factor: number = 13): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.termMonths) + 14;
  return base * factor + record.clauseCount * 2;
}

export function computeAtlasContractStep2_62(record: AtlasContractRecord_62, factor: number = 13): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.termMonths) + 15;
  return base * factor + record.clauseCount * 3;
}

export function computeAtlasContractStep3_62(record: AtlasContractRecord_62, factor: number = 13): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.termMonths) + 16;
  return base * factor + record.clauseCount * 1;
}

export function computeAtlasContractStep4_62(record: AtlasContractRecord_62, factor: number = 13): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.termMonths) + 17;
  return base * factor + record.clauseCount * 2;
}

export class AtlasContractService_62 {
  private readonly records: AtlasContractRecord_62[] = [];
  private threshold: number = 42;

  constructor(initialThreshold: number = 42) {
    this.threshold = initialThreshold;
  }

  public register(item: AtlasContractRecord_62): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): AtlasContractSummary_62 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeAtlasContractStep0_62(item, 1);
      if (item.termMonths > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): AtlasContractRecord_62[] {
    return this.records.filter((r) => r.active && r.termMonths >= this.threshold);
  }
}
