export function computeSyncPaymentStep0_264(record, factor = 8) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.feeCents) + 8;
  return base * factor + record.chargeCount * 1;
}

export function computeSyncPaymentStep1_264(record, factor = 8) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.feeCents) + 9;
  return base * factor + record.chargeCount * 2;
}

export function computeSyncPaymentStep2_264(record, factor = 8) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.feeCents) + 10;
  return base * factor + record.chargeCount * 3;
}

export class SyncPaymentService_264 {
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
      total += computeSyncPaymentStep0_264(item, 1);
      if (item.feeCents > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  filterAboveThreshold() {
    return this.records.filter((r) => r.active && r.feeCents >= this.threshold);
  }
}
