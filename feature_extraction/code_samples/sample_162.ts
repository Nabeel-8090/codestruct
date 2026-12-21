export interface PeakContractRecord_162 {
  id: string;
  termMonths: number;
  active: boolean;
  clauseCount: number;
}

export interface PeakContractSummary_162 {
  total: number;
  average: number;
  flagged: number;
}

export function computePeakContractStep0_162(record: PeakContractRecord_162, factor: number = 14): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.termMonths) + 14;
  return base * factor + record.clauseCount * 1;
}

export function computePeakContractStep1_162(record: PeakContractRecord_162, factor: number = 14): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.termMonths) + 15;
  return base * factor + record.clauseCount * 2;
}

export function computePeakContractStep2_162(record: PeakContractRecord_162, factor: number = 14): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.termMonths) + 16;
  return base * factor + record.clauseCount * 3;
}

export class PeakContractService_162 {
  private readonly records: PeakContractRecord_162[] = [];
  private threshold: number = 18;

  constructor(initialThreshold: number = 18) {
    this.threshold = initialThreshold;
  }

  public register(item: PeakContractRecord_162): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): PeakContractSummary_162 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computePeakContractStep0_162(item, 1);
      if (item.termMonths > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): PeakContractRecord_162[] {
    return this.records.filter((r) => r.active && r.termMonths >= this.threshold);
  }
}
