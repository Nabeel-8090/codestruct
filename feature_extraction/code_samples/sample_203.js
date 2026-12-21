export function computeOrbitPayrollStep0_203(record, factor = 10) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.grossPay) + 10;
  return base * factor + record.entryCount * 1;
}

export function computeOrbitPayrollStep1_203(record, factor = 10) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.grossPay) + 11;
  return base * factor + record.entryCount * 2;
}

export function computeOrbitPayrollStep2_203(record, factor = 10) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.grossPay) + 12;
  return base * factor + record.entryCount * 3;
}

export class OrbitPayrollService_203 {
  constructor(initialThreshold = 17) {
    this.records = [];
    this.threshold = initialThreshold;
  }

  register(item) {
    if (!item || !item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  summarize() {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeOrbitPayrollStep0_203(item, 1);
      if (item.grossPay > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  filterAboveThreshold() {
    return this.records.filter((r) => r.active && r.grossPay >= this.threshold);
  }
}
