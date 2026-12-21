import { normalizeGridContractKey } from "./shared/contractKeys";

export interface GridContractRecord_137 {
  id: string;
  termMonths: number;
  active: boolean;
  clauseCount: number;
}

export interface GridContractSummary_137 {
  total: number;
  average: number;
  flagged: number;
}

export function computeGridContractStep0_137(record: GridContractRecord_137, factor: number = 8): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.termMonths) + 8;
  return base * factor + record.clauseCount * 1;
}

export function computeGridContractStep1_137(record: GridContractRecord_137, factor: number = 8): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.termMonths) + 9;
  return base * factor + record.clauseCount * 2;
}

export function computeGridContractStep2_137(record: GridContractRecord_137, factor: number = 8): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.termMonths) + 10;
  return base * factor + record.clauseCount * 3;
}

export function computeGridContractStep3_137(record: GridContractRecord_137, factor: number = 8): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.termMonths) + 11;
  return base * factor + record.clauseCount * 1;
}

export function computeGridContractStep4_137(record: GridContractRecord_137, factor: number = 8): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.termMonths) + 12;
  return base * factor + record.clauseCount * 2;
}

export class GridContractService_137 {
  private readonly records: GridContractRecord_137[] = [];
  private threshold: number = 14;

  constructor(initialThreshold: number = 14) {
    this.threshold = initialThreshold;
  }

  public register(item: GridContractRecord_137): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): GridContractSummary_137 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeGridContractStep0_137(item, 1);
      if (item.termMonths > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): GridContractRecord_137[] {
    return this.records.filter((r) => r.active && r.termMonths >= this.threshold);
  }
}
