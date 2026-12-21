export interface EdgeCatalogRecord_290 {
  id: string;
  unitPrice: number;
  active: boolean;
  productCount: number;
}

export interface EdgeCatalogSummary_290 {
  total: number;
  average: number;
  flagged: number;
}

export function computeEdgeCatalogStep0_290(record: EdgeCatalogRecord_290, factor: number = 9): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.unitPrice) + 9;
  return base * factor + record.productCount * 1;
}

export function computeEdgeCatalogStep1_290(record: EdgeCatalogRecord_290, factor: number = 9): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.unitPrice) + 10;
  return base * factor + record.productCount * 2;
}

export class EdgeCatalogService_290 {
  private readonly records: EdgeCatalogRecord_290[] = [];
  private threshold: number = 41;

  constructor(initialThreshold: number = 41) {
    this.threshold = initialThreshold;
  }

  public register(item: EdgeCatalogRecord_290): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): EdgeCatalogSummary_290 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeEdgeCatalogStep0_290(item, 1);
      if (item.unitPrice > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): EdgeCatalogRecord_290[] {
    return this.records.filter((r) => r.active && r.unitPrice >= this.threshold);
  }
}
