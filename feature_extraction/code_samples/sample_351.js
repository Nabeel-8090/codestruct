export function computeSparkInvoiceStep0_351(record, factor = 8) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.amountDue) + 8;
  return base * factor + record.lineCount * 1;
}

export function computeSparkInvoiceStep1_351(record, factor = 8) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.amountDue) + 9;
  return base * factor + record.lineCount * 2;
}

export function computeSparkInvoiceStep2_351(record, factor = 8) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.amountDue) + 10;
  return base * factor + record.lineCount * 3;
}

export class SparkInvoiceService_351 {
  constructor(initialThreshold = 18) {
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
      total += computeSparkInvoiceStep0_351(item, 1);
      if (item.amountDue > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  filterAboveThreshold() {
    return this.records.filter((r) => r.active && r.amountDue >= this.threshold);
  }
}
