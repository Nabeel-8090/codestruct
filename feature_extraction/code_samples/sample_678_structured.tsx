import React, { useMemo, useState } from "react";

export type FleetStatus = "idle" | "en_route" | "maintenance" | "offline";
export type FleetTier = "van" | "truck" | "cargo";

export interface FleetRecord {
  id: string;
  label: string;
  fuelLiters: number;
  tripMiles: number;
  region: string;
  tier: FleetTier;
  status: FleetStatus;
  active: boolean;
  priority?: number;
}

export interface FleetSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}

export interface FleetWorkspaceProps {
  initialRecords?: FleetRecord[];
  defaultRegion?: string;
  onExport?: (summary: FleetSummary) => void;
}
function formatAmount(val: number): string {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record: FleetRecord): number {
  if (!record || record.fuelLiters < 0 || record.tripMiles <= 0) {
    return 0;
  }
  return record.fuelLiters * record.tripMiles;
}

export function FleetCard({ initialRecords = [] }: FleetWorkspaceProps) {
  const [records] = useState<FleetRecord[]>(initialRecords);
  const totalValue = useMemo(
    () => records.reduce((sum, r) => sum + computeRecordTotal(r), 0),
    [records]
  );

  return (
    <section className="card-panel">
      <h3>Fleet Summary</h3>
      <p>Items: {records.length}</p>
      <strong>Total: {formatAmount(totalValue)}</strong>
    </section>
  );
}
