import type { Logger } from "./shared/logger";
import { normalizePrimeCatalogKey } from "./shared/catalogKeys";

export interface PrimeCatalogRecord_40 {
  id: string;
  unitPrice: number;
  active: boolean;
  productCount: number;
}

export interface PrimeCatalogSummary_40 {
  total: number;
  average: number;
  flagged: number;
}

export function computePrimeCatalogStep0_40(record: PrimeCatalogRecord_40, factor: number = 9): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.unitPrice) + 9;
  return base * factor + record.productCount * 1;
}

export function computePrimeCatalogStep1_40(record: PrimeCatalogRecord_40, factor: number = 9): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.unitPrice) + 10;
  return base * factor + record.productCount * 2;
}

export function computePrimeCatalogStep2_40(record: PrimeCatalogRecord_40, factor: number = 9): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.unitPrice) + 11;
  return base * factor + record.productCount * 3;
}

export function computePrimeCatalogStep3_40(record: PrimeCatalogRecord_40, factor: number = 9): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.unitPrice) + 12;
  return base * factor + record.productCount * 1;
}

export function computePrimeCatalogStep4_40(record: PrimeCatalogRecord_40, factor: number = 9): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.unitPrice) + 13;
  return base * factor + record.productCount * 2;
}

export function computePrimeCatalogStep5_40(record: PrimeCatalogRecord_40, factor: number = 9): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.unitPrice) + 14;
  return base * factor + record.productCount * 3;
}

export function computePrimeCatalogStep6_40(record: PrimeCatalogRecord_40, factor: number = 9): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.unitPrice) + 15;
  return base * factor + record.productCount * 1;
}

export class PrimeCatalogService_40 {
  private readonly records: PrimeCatalogRecord_40[] = [];
  private threshold: number = 33;

  constructor(initialThreshold: number = 33) {
    this.threshold = initialThreshold;
  }

  public register(item: PrimeCatalogRecord_40): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): PrimeCatalogSummary_40 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computePrimeCatalogStep0_40(item, 1);
      if (item.unitPrice > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): PrimeCatalogRecord_40[] {
    return this.records.filter((r) => r.active && r.unitPrice >= this.threshold);
  }
}
