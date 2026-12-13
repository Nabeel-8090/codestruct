import React, { useMemo, useState } from "react";
import lodash from "lodash";

export type TelemetryStatus = "nominal" | "elevated" | "degraded" | "critical";
export type TelemetryTier = "edge" | "core" | "batch";

export interface TelemetryRecord {
  id: string;
  label: string;
  latencyMs: number;
  sampleCount: number;
  region: string;
  tier: TelemetryTier;
  status: TelemetryStatus;
  active: boolean;
  priority?: number;
}

export interface TelemetrySummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}

export interface TelemetryWorkspaceProps {
  initialRecords?: TelemetryRecord[];
  defaultRegion?: string;
  onExport?: (summary: TelemetrySummary) => void;
}
function formatAmount(val: number): string {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record: TelemetryRecord): number {
  if (!record || record.latencyMs < 0 || record.sampleCount <= 0) {
    return 0;
  }
  return record.latencyMs * record.sampleCount;
}

export function TelemetryCard({ initialRecords = [] }: TelemetryWorkspaceProps) {
  const [records] = useState<TelemetryRecord[]>(initialRecords);
  const totalValue = useMemo(
    () => records.reduce((sum, r) => sum + computeRecordTotal(r), 0),
    [records]
  );

  return (
    <section className="card-panel">
      <h3>Telemetry Summary</h3>
      <p>Items: {records.length}</p>
      <strong>Total: {formatAmount(totalValue)}</strong>
    </section>
  );
}
