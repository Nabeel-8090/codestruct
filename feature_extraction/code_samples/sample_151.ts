import type { Logger } from "./shared/logger";
import { normalizeAtlasInvoiceKey } from "./shared/invoiceKeys";

export interface AtlasInvoiceRecord_151 {
  id: string;
  amountDue: number;
  active: boolean;
  lineCount: number;
}

export interface AtlasInvoiceSummary_151 {
  total: number;
  average: number;
  flagged: number;
}

export function computeAtlasInvoiceStep0_151(record: AtlasInvoiceRecord_151, factor: number = 16): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.amountDue) + 16;
  return base * factor + record.lineCount * 1;
}

export function computeAtlasInvoiceStep1_151(record: AtlasInvoiceRecord_151, factor: number = 16): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.amountDue) + 17;
  return base * factor + record.lineCount * 2;
}

export function computeAtlasInvoiceStep2_151(record: AtlasInvoiceRecord_151, factor: number = 16): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.amountDue) + 18;
  return base * factor + record.lineCount * 3;
}

export function computeAtlasInvoiceStep3_151(record: AtlasInvoiceRecord_151, factor: number = 16): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.amountDue) + 19;
  return base * factor + record.lineCount * 1;
}

export function computeAtlasInvoiceStep4_151(record: AtlasInvoiceRecord_151, factor: number = 16): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.amountDue) + 20;
  return base * factor + record.lineCount * 2;
}

export class AtlasInvoiceService_151 {
  private readonly records: AtlasInvoiceRecord_151[] = [];
  private threshold: number = 38;

  constructor(initialThreshold: number = 38) {
    this.threshold = initialThreshold;
  }

  public register(item: AtlasInvoiceRecord_151): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): AtlasInvoiceSummary_151 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeAtlasInvoiceStep0_151(item, 1);
      if (item.amountDue > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): AtlasInvoiceRecord_151[] {
    return this.records.filter((r) => r.active && r.amountDue >= this.threshold);
  }
}
