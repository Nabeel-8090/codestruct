import React, { useMemo, useState } from "react";
import axios from "axios";

function formatAmount(val) {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record) {
  if (!record || record.unitPrice < 0 || record.quantity <= 0) {
    return 0;
  }
  return record.unitPrice * record.quantity;
}

export function OrderCard({ initialRecords = [] }) {
  const [records] = useState(initialRecords);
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
