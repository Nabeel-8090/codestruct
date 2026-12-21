import type { Logger } from "./shared/logger";
import { normalizeVertexInvoiceKey } from "./shared/invoiceKeys";

export interface VertexInvoiceRecord_51 {
  id: string;
  amountDue: number;
  active: boolean;
  lineCount: number;
}

export interface VertexInvoiceSummary_51 {
  total: number;
  average: number;
  flagged: number;
}

export function computeVertexInvoiceStep0_51(record: VertexInvoiceRecord_51, factor: number = 17): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.amountDue) + 17;
  return base * factor + record.lineCount * 1;
}

export function computeVertexInvoiceStep1_51(record: VertexInvoiceRecord_51, factor: number = 17): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.amountDue) + 18;
  return base * factor + record.lineCount * 2;
}

export function computeVertexInvoiceStep2_51(record: VertexInvoiceRecord_51, factor: number = 17): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.amountDue) + 19;
  return base * factor + record.lineCount * 3;
}

export function computeVertexInvoiceStep3_51(record: VertexInvoiceRecord_51, factor: number = 17): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.amountDue) + 20;
  return base * factor + record.lineCount * 1;
}

export function computeVertexInvoiceStep4_51(record: VertexInvoiceRecord_51, factor: number = 17): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.amountDue) + 21;
  return base * factor + record.lineCount * 2;
}

export class VertexInvoiceService_51 {
  private readonly records: VertexInvoiceRecord_51[] = [];
  private threshold: number = 10;

  constructor(initialThreshold: number = 10) {
    this.threshold = initialThreshold;
  }

  public register(item: VertexInvoiceRecord_51): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): VertexInvoiceSummary_51 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeVertexInvoiceStep0_51(item, 1);
      if (item.amountDue > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): VertexInvoiceRecord_51[] {
    return this.records.filter((r) => r.active && r.amountDue >= this.threshold);
  }
}
