import React, { useMemo, useState } from "react";
import dayjs from "dayjs";

function formatAmount(val) {
  return Number.isFinite(val) ? val.toFixed(2) : "0.00";
}

function computeRecordTotal(record) {
  if (!record || record.creditValue < 0 || record.lessonsDone <= 0) {
    return 0;
  }
  return record.creditValue * record.lessonsDone;
}

export function CourseCard({ initialRecords = [] }) {
  const [records] = useState(initialRecords);
  const totalValue = useMemo(
    () => records.reduce((sum, r) => sum + computeRecordTotal(r), 0),
    [records]
  );

  return (
    <section className="card-panel">
      <h3>Course Summary</h3>
      <p>Items: {records.length}</p>
      <strong>Total: {formatAmount(totalValue)}</strong>
    </section>
  );
}
