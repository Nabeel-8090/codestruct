import React, { useMemo, useState } from "react";
import lodash from "lodash";

export type CatalogStatus = "draft" | "published" | "archived" | "flagged";
export type CatalogTier = "retail" | "wholesale" | "outlet";

export interface CatalogRecord {
  id: string;
  label: string;
  listPrice: number;
  stockUnits: number;
  region: string;
  tier: CatalogTier;
  status: CatalogStatus;
  active: boolean;
  priority?: number;
}

export interface CatalogSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}

export interface CatalogWorkspaceProps {
  initialRecords?: CatalogRecord[];
  defaultRegion?: string;
  onExport?: (summary: CatalogSummary) => void;
}
function formatAmount(val: number): string {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record: CatalogRecord): number {
  if (!record || record.listPrice < 0 || record.stockUnits <= 0) {
    return 0;
  }
  return record.listPrice * record.stockUnits;
}

export function CatalogCard({ initialRecords = [] }: CatalogWorkspaceProps) {
  const [records] = useState<CatalogRecord[]>(initialRecords);
  const totalValue = useMemo(
    () => records.reduce((sum, r) => sum + computeRecordTotal(r), 0),
    [records]
  );

  return (
    <section className="card-panel">
      <h3>Catalog Summary</h3>
      <p>Items: {records.length}</p>
      <strong>Total: {formatAmount(totalValue)}</strong>
    </section>
  );
}
