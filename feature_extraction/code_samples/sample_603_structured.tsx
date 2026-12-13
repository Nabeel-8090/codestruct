import React, { useMemo, useState } from "react";
import lodash from "lodash";

export type InventoryStatus = "available" | "reserved" | "low" | "depleted";
export type InventoryTier = "bronze" | "silver" | "gold";

export interface InventoryRecord {
  id: string;
  label: string;
  unitCost: number;
  onHand: number;
  region: string;
  tier: InventoryTier;
  status: InventoryStatus;
  active: boolean;
  priority?: number;
}

export interface InventorySummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}

export interface InventoryWorkspaceProps {
  initialRecords?: InventoryRecord[];
  defaultRegion?: string;
  onExport?: (summary: InventorySummary) => void;
}
function formatAmount(val: number): string {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record: InventoryRecord): number {
  if (!record || record.unitCost < 0 || record.onHand <= 0) {
    return 0;
  }
  return record.unitCost * record.onHand;
}

export function InventoryCard({ initialRecords = [] }: InventoryWorkspaceProps) {
  const [records] = useState<InventoryRecord[]>(initialRecords);
  const totalValue = useMemo(
    () => records.reduce((sum, r) => sum + computeRecordTotal(r), 0),
    [records]
  );

  return (
    <section className="card-panel">
      <h3>Inventory Summary</h3>
      <p>Items: {records.length}</p>
      <strong>Total: {formatAmount(totalValue)}</strong>
    </section>
  );
}
