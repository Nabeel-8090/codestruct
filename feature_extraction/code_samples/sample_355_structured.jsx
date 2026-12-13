import React, { useMemo, useState } from "react";
import * as joseLib from "jose";

function formatAmount(val) {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record) {
  if (!record || record.riskScore < 0 || record.attempts <= 0) {
    return 0;
  }
  return record.riskScore * record.attempts;
}

export function IdentityCard({ initialRecords = [] }) {
  const [records] = useState(initialRecords);
  const totalValue = useMemo(
    () => records.reduce((sum, r) => sum + computeRecordTotal(r), 0),
    [records]
  );

  return (
    <section className="card-panel">
      <h3>Identity Summary</h3>
      <p>Items: {records.length}</p>
      <strong>Total: {formatAmount(totalValue)}</strong>
    </section>
  );
}
