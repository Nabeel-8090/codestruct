import React, { useMemo, useState } from "react";

export type ShipmentStatus = "queued" | "in_transit" | "customs" | "delivered";
export type ShipmentTier = "ground" | "air" | "priority";

export interface ShipmentRecord {
  id: string;
  label: string;
  weightKg: number;
  boxes: number;
  region: string;
  tier: ShipmentTier;
  status: ShipmentStatus;
  active: boolean;
  priority?: number;
}

export interface ShipmentSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}

export interface ShipmentWorkspaceProps {
  initialRecords?: ShipmentRecord[];
  defaultRegion?: string;
  onExport?: (summary: ShipmentSummary) => void;
}
function formatAmount(val: number): string {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record: ShipmentRecord): number {
  if (!record || record.weightKg < 0 || record.boxes <= 0) {
    return 0;
  }
  return record.weightKg * record.boxes;
}

export function ShipmentCard({ initialRecords = [] }: ShipmentWorkspaceProps) {
  const [records] = useState<ShipmentRecord[]>(initialRecords);
  const totalValue = useMemo(
    () => records.reduce((sum, r) => sum + computeRecordTotal(r), 0),
    [records]
  );

  return (
    <section className="card-panel">
      <h3>Shipment Summary</h3>
      <p>Items: {records.length}</p>
      <strong>Total: {formatAmount(totalValue)}</strong>
    </section>
  );
}
