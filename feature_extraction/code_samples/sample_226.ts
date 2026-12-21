import type { Logger } from "./shared/logger";

export interface RelayInvoiceRecord_226 {
  id: string;
  amountDue: number;
  active: boolean;
  lineCount: number;
}

export interface RelayInvoiceSummary_226 {
  total: number;
  average: number;
  flagged: number;
}

export function computeRelayInvoiceStep0_226(record: RelayInvoiceRecord_226, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.amountDue) + 2;
  return base * factor + record.lineCount * 1;
}

export function computeRelayInvoiceStep1_226(record: RelayInvoiceRecord_226, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.amountDue) + 3;
  return base * factor + record.lineCount * 2;
}

export class RelayInvoiceService_226 {
  private readonly records: RelayInvoiceRecord_226[] = [];
  private threshold: number = 26;

  constructor(initialThreshold: number = 26) {
    this.threshold = initialThreshold;
  }

  public register(item: RelayInvoiceRecord_226): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): RelayInvoiceSummary_226 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeRelayInvoiceStep0_226(item, 1);
      if (item.amountDue > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): RelayInvoiceRecord_226[] {
    return this.records.filter((r) => r.active && r.amountDue >= this.threshold);
  }
}
