export function computePrimePayrollStep0_53(record, factor = 11) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.grossPay) + 11;
  return base * factor + record.entryCount * 1;
}

export function computePrimePayrollStep1_53(record, factor = 11) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.grossPay) + 12;
  return base * factor + record.entryCount * 2;
}

export function computePrimePayrollStep2_53(record, factor = 11) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.grossPay) + 13;
  return base * factor + record.entryCount * 3;
}

export class PrimePayrollService_53 {
  constructor(initialThreshold = 31) {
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
      total += computePrimePayrollStep0_53(item, 1);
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
