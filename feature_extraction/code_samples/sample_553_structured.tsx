import React, { useMemo, useState } from "react";
import axios from "axios";

export type DocumentStatus = "uploading" | "verified" | "shared" | "expired";
export type DocumentTier = "private" | "team" | "public";

export interface DocumentRecord {
  id: string;
  label: string;
  byteSize: number;
  chunks: number;
  region: string;
  tier: DocumentTier;
  status: DocumentStatus;
  active: boolean;
  priority?: number;
}

export interface DocumentSummary {
  count: number;
  activeCount: number;
  grossTotal: number;
  adjustedTotal: number;
  warnings: string[];
}

export interface DocumentWorkspaceProps {
  initialRecords?: DocumentRecord[];
  defaultRegion?: string;
  onExport?: (summary: DocumentSummary) => void;
}
function formatAmount(val: number): string {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record: DocumentRecord): number {
  if (!record || record.byteSize < 0 || record.chunks <= 0) {
    return 0;
  }
  return record.byteSize * record.chunks;
}

export function DocumentCard({ initialRecords = [] }: DocumentWorkspaceProps) {
  const [records] = useState<DocumentRecord[]>(initialRecords);
  const totalValue = useMemo(
    () => records.reduce((sum, r) => sum + computeRecordTotal(r), 0),
    [records]
  );

  return (
    <section className="card-panel">
      <h3>Document Summary</h3>
      <p>Items: {records.length}</p>
      <strong>Total: {formatAmount(totalValue)}</strong>
    </section>
  );
}
