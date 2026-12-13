import React, { useMemo, useState } from "react";
import * as decimaljsLib from "decimal.js";

function formatAmount(val) {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record) {
  if (!record || record.hourlyRate < 0 || record.hoursWorked <= 0) {
    return 0;
  }
  return record.hourlyRate * record.hoursWorked;
}

export function PayrollCard({ initialRecords = [] }) {
  const [records] = useState(initialRecords);
  const totalValue = useMemo(
    () => records.reduce((sum, r) => sum + computeRecordTotal(r), 0),
    [records]
  );

  return (
    <section className="card-panel">
      <h3>Payroll Summary</h3>
      <p>Items: {records.length}</p>
      <strong>Total: {formatAmount(totalValue)}</strong>
    </section>
  );
}
