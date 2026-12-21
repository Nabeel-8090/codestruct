import type { Logger } from "./shared/logger";

export interface OrbitCatalogRecord_165 {
  id: string;
  unitPrice: number;
  active: boolean;
  productCount: number;
}

export interface OrbitCatalogSummary_165 {
  total: number;
  average: number;
  flagged: number;
}

export function computeOrbitCatalogStep0_165(record: OrbitCatalogRecord_165, factor: number = 10): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.unitPrice) + 10;
  return base * factor + record.productCount * 1;
}

export function computeOrbitCatalogStep1_165(record: OrbitCatalogRecord_165, factor: number = 10): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.unitPrice) + 11;
  return base * factor + record.productCount * 2;
}

export function computeOrbitCatalogStep2_165(record: OrbitCatalogRecord_165, factor: number = 10): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.unitPrice) + 12;
  return base * factor + record.productCount * 3;
}

export class OrbitCatalogService_165 {
  private readonly records: OrbitCatalogRecord_165[] = [];
  private threshold: number = 8;

  constructor(initialThreshold: number = 8) {
    this.threshold = initialThreshold;
  }

  public register(item: OrbitCatalogRecord_165): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): OrbitCatalogSummary_165 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeOrbitCatalogStep0_165(item, 1);
      if (item.unitPrice > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): OrbitCatalogRecord_165[] {
    return this.records.filter((r) => r.active && r.unitPrice >= this.threshold);
  }
}
