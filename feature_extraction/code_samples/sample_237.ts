import type { Logger } from "./shared/logger";
import { normalizeVertexContractKey } from "./shared/contractKeys";

export interface VertexContractRecord_237 {
  id: string;
  termMonths: number;
  active: boolean;
  clauseCount: number;
}

export interface VertexContractSummary_237 {
  total: number;
  average: number;
  flagged: number;
}

export function computeVertexContractStep0_237(record: VertexContractRecord_237, factor: number = 17): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.termMonths) + 17;
  return base * factor + record.clauseCount * 1;
}

export function computeVertexContractStep1_237(record: VertexContractRecord_237, factor: number = 17): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.termMonths) + 18;
  return base * factor + record.clauseCount * 2;
}

export function computeVertexContractStep2_237(record: VertexContractRecord_237, factor: number = 17): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.termMonths) + 19;
  return base * factor + record.clauseCount * 3;
}

export function computeVertexContractStep3_237(record: VertexContractRecord_237, factor: number = 17): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.termMonths) + 20;
  return base * factor + record.clauseCount * 1;
}

export function computeVertexContractStep4_237(record: VertexContractRecord_237, factor: number = 17): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.termMonths) + 21;
  return base * factor + record.clauseCount * 2;
}

export class VertexContractService_237 {
  private readonly records: VertexContractRecord_237[] = [];
  private threshold: number = 42;

  constructor(initialThreshold: number = 42) {
    this.threshold = initialThreshold;
  }

  public register(item: VertexContractRecord_237): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): VertexContractSummary_237 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeVertexContractStep0_237(item, 1);
      if (item.termMonths > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): VertexContractRecord_237[] {
    return this.records.filter((r) => r.active && r.termMonths >= this.threshold);
  }
}
