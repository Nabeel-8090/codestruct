export function computePeakAccountStep0_82(record, factor = 9) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.balance) + 9;
  return base * factor + record.ledgerCount * 1;
}

export function computePeakAccountStep1_82(record, factor = 9) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.balance) + 10;
  return base * factor + record.ledgerCount * 2;
}

export function computePeakAccountStep2_82(record, factor = 9) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.balance) + 11;
  return base * factor + record.ledgerCount * 3;
}

export class PeakAccountService_82 {
  constructor(initialThreshold = 13) {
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
      total += computePeakAccountStep0_82(item, 1);
      if (item.balance > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  filterAboveThreshold() {
    return this.records.filter((r) => r.active && r.balance >= this.threshold);
  }
}
