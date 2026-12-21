export function computeEchoPayrollStep0_478(record, factor = 3) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.grossPay) + 3;
  return base * factor + record.entryCount * 1;
}

export function computeEchoPayrollStep1_478(record, factor = 3) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.grossPay) + 4;
  return base * factor + record.entryCount * 2;
}

export function computeEchoPayrollStep2_478(record, factor = 3) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.grossPay) + 5;
  return base * factor + record.entryCount * 3;
}

export class EchoPayrollService_478 {
  constructor(initialThreshold = 34) {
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
      total += computeEchoPayrollStep0_478(item, 1);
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
