import React, { useMemo, useState } from "react";
import axios from "axios";

export type OrderStatus = "pending" | "packed" | "shipped" | "delivered";
export type OrderTier = "standard" | "plus" | "enterprise";

export interface OrderRecord {
  id: string;
  label: string;
  unitPrice: number;
  quantity: number;
  region: string;
  tier: OrderTier;
  status: OrderStatus;
  active: boolean;
  priority?: number;
}

export interface OrderSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}

export interface OrderWorkspaceProps {
  initialRecords?: OrderRecord[];
  defaultRegion?: string;
  onExport?: (summary: OrderSummary) => void;
}
function formatAmount(val: number): string {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record: OrderRecord): number {
  if (!record || record.unitPrice < 0 || record.quantity <= 0) {
    return 0;
  }
  return record.unitPrice * record.quantity;
}

export function OrderCard({ initialRecords = [] }: OrderWorkspaceProps) {
  const [records] = useState<OrderRecord[]>(initialRecords);
  const totalValue = useMemo(
    () => records.reduce((sum, r) => sum + computeRecordTotal(r), 0),
    [records]
  );

  return (
    <section className="card-panel">
      <h3>Order Summary</h3>
      <p>Items: {records.length}</p>
      <strong>Total: {formatAmount(totalValue)}</strong>
    </section>
  );
}
