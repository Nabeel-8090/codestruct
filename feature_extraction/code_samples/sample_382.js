export function computeDeltaAccountStep0_382(record, factor = 10) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.balance) + 10;
  return base * factor + record.ledgerCount * 1;
}

export function computeDeltaAccountStep1_382(record, factor = 10) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.balance) + 11;
  return base * factor + record.ledgerCount * 2;
}

export function computeDeltaAccountStep2_382(record, factor = 10) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.balance) + 12;
  return base * factor + record.ledgerCount * 3;
}

export class DeltaAccountService_382 {
  constructor(initialThreshold = 27) {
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
      total += computeDeltaAccountStep0_382(item, 1);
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
