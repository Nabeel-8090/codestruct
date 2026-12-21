export function computeAtlasBillingStep0_23(record, factor = 18) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.taxRate) + 18;
  return base * factor + record.cycleCount * 1;
}

export function computeAtlasBillingStep1_23(record, factor = 18) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.taxRate) + 19;
  return base * factor + record.cycleCount * 2;
}

export function computeAtlasBillingStep2_23(record, factor = 18) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.taxRate) + 20;
  return base * factor + record.cycleCount * 3;
}

export class AtlasBillingService_23 {
  constructor(initialThreshold = 14) {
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
      total += computeAtlasBillingStep0_23(item, 1);
      if (item.taxRate > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  filterAboveThreshold() {
    return this.records.filter((r) => r.active && r.taxRate >= this.threshold);
  }
}
