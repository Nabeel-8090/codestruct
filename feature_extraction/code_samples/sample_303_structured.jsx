import React, { useMemo, useState } from "react";

function formatAmount(val) {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record) {
  if (!record || record.unitCost < 0 || record.onHand <= 0) {
    return 0;
  }
  return record.unitCost * record.onHand;
}

export function InventoryCard({ initialRecords = [] }) {
  const [records] = useState(initialRecords);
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
