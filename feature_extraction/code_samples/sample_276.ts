import type { Logger } from "./shared/logger";
import { normalizeGridInvoiceKey } from "./shared/invoiceKeys";

export interface GridInvoiceRecord_276 {
  id: string;
  amountDue: number;
  active: boolean;
  lineCount: number;
}

export interface GridInvoiceSummary_276 {
  total: number;
  average: number;
  flagged: number;
}

export function computeGridInvoiceStep0_276(record: GridInvoiceRecord_276, factor: number = 5): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.amountDue) + 5;
  return base * factor + record.lineCount * 1;
}

export function computeGridInvoiceStep1_276(record: GridInvoiceRecord_276, factor: number = 5): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.amountDue) + 6;
  return base * factor + record.lineCount * 2;
}

export function computeGridInvoiceStep2_276(record: GridInvoiceRecord_276, factor: number = 5): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.amountDue) + 7;
  return base * factor + record.lineCount * 3;
}

export function computeGridInvoiceStep3_276(record: GridInvoiceRecord_276, factor: number = 5): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.amountDue) + 8;
  return base * factor + record.lineCount * 1;
}

export function computeGridInvoiceStep4_276(record: GridInvoiceRecord_276, factor: number = 5): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.amountDue) + 9;
  return base * factor + record.lineCount * 2;
}

export function computeGridInvoiceStep5_276(record: GridInvoiceRecord_276, factor: number = 5): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.amountDue) + 10;
  return base * factor + record.lineCount * 3;
}

export function computeGridInvoiceStep6_276(record: GridInvoiceRecord_276, factor: number = 5): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.amountDue) + 11;
  return base * factor + record.lineCount * 1;
}

export class GridInvoiceService_276 {
  private readonly records: GridInvoiceRecord_276[] = [];
  private threshold: number = 38;

  constructor(initialThreshold: number = 38) {
    this.threshold = initialThreshold;
  }

  public register(item: GridInvoiceRecord_276): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): GridInvoiceSummary_276 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeGridInvoiceStep0_276(item, 1);
      if (item.amountDue > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): GridInvoiceRecord_276[] {
    return this.records.filter((r) => r.active && r.amountDue >= this.threshold);
  }
}
