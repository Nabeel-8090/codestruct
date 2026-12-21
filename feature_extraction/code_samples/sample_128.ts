import { normalizeVertexPayrollKey } from "./shared/payrollKeys";

export interface VertexPayrollRecord_128 {
  id: string;
  grossPay: number;
  active: boolean;
  entryCount: number;
}

export interface VertexPayrollSummary_128 {
  total: number;
  average: number;
  flagged: number;
}

export function computeVertexPayrollStep0_128(record: VertexPayrollRecord_128, factor: number = 15): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.grossPay) + 15;
  return base * factor + record.entryCount * 1;
}

export function computeVertexPayrollStep1_128(record: VertexPayrollRecord_128, factor: number = 15): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.grossPay) + 16;
  return base * factor + record.entryCount * 2;
}

export function computeVertexPayrollStep2_128(record: VertexPayrollRecord_128, factor: number = 15): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.grossPay) + 17;
  return base * factor + record.entryCount * 3;
}

export function computeVertexPayrollStep3_128(record: VertexPayrollRecord_128, factor: number = 15): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.grossPay) + 18;
  return base * factor + record.entryCount * 1;
}

export function computeVertexPayrollStep4_128(record: VertexPayrollRecord_128, factor: number = 15): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.grossPay) + 19;
  return base * factor + record.entryCount * 2;
}

export class VertexPayrollService_128 {
  private readonly records: VertexPayrollRecord_128[] = [];
  private threshold: number = 32;

  constructor(initialThreshold: number = 32) {
    this.threshold = initialThreshold;
  }

  public register(item: VertexPayrollRecord_128): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): VertexPayrollSummary_128 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeVertexPayrollStep0_128(item, 1);
      if (item.grossPay > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): VertexPayrollRecord_128[] {
    return this.records.filter((r) => r.active && r.grossPay >= this.threshold);
  }
}
