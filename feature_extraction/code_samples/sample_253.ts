import { normalizeRelayPayrollKey } from "./shared/payrollKeys";

export interface RelayPayrollRecord_253 {
  id: string;
  grossPay: number;
  active: boolean;
  entryCount: number;
}

export interface RelayPayrollSummary_253 {
  total: number;
  average: number;
  flagged: number;
}

export function computeRelayPayrollStep0_253(record: RelayPayrollRecord_253, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.grossPay) + 2;
  return base * factor + record.entryCount * 1;
}

export function computeRelayPayrollStep1_253(record: RelayPayrollRecord_253, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.grossPay) + 3;
  return base * factor + record.entryCount * 2;
}

export function computeRelayPayrollStep2_253(record: RelayPayrollRecord_253, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.grossPay) + 4;
  return base * factor + record.entryCount * 3;
}

export function computeRelayPayrollStep3_253(record: RelayPayrollRecord_253, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.grossPay) + 5;
  return base * factor + record.entryCount * 1;
}

export function computeRelayPayrollStep4_253(record: RelayPayrollRecord_253, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.grossPay) + 6;
  return base * factor + record.entryCount * 2;
}

export class RelayPayrollService_253 {
  private readonly records: RelayPayrollRecord_253[] = [];
  private threshold: number = 8;

  constructor(initialThreshold: number = 8) {
    this.threshold = initialThreshold;
  }

  public register(item: RelayPayrollRecord_253): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): RelayPayrollSummary_253 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeRelayPayrollStep0_253(item, 1);
      if (item.grossPay > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): RelayPayrollRecord_253[] {
    return this.records.filter((r) => r.active && r.grossPay >= this.threshold);
  }
}
