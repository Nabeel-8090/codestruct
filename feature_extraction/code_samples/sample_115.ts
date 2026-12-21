export interface MetroCatalogRecord_115 {
  id: string;
  unitPrice: number;
  active: boolean;
  productCount: number;
}

export interface MetroCatalogSummary_115 {
  total: number;
  average: number;
  flagged: number;
}

export function computeMetroCatalogStep0_115(record: MetroCatalogRecord_115, factor: number = 15): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.unitPrice) + 15;
  return base * factor + record.productCount * 1;
}

export function computeMetroCatalogStep1_115(record: MetroCatalogRecord_115, factor: number = 15): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.unitPrice) + 16;
  return base * factor + record.productCount * 2;
}
