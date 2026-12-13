import React, { useMemo, useState } from "react";
import lodash from "lodash";

function formatAmount(val) {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record) {
  if (!record || record.latencyMs < 0 || record.sampleCount <= 0) {
    return 0;
  }
  return record.latencyMs * record.sampleCount;
}

export function TelemetryCard({ initialRecords = [] }) {
  const [records] = useState(initialRecords);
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
