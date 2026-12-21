export function computeRapidTenantStep0_69(record, factor = 9) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.usagePct) + 9;
  return base * factor + record.quotaCount * 1;
}

export function computeRapidTenantStep1_69(record, factor = 9) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.usagePct) + 10;
  return base * factor + record.quotaCount * 2;
}

export function computeRapidTenantStep2_69(record, factor = 9) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.usagePct) + 11;
  return base * factor + record.quotaCount * 3;
}

export class RapidTenantService_69 {
  constructor(initialThreshold = 12) {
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
      total += computeRapidTenantStep0_69(item, 1);
      if (item.usagePct > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  filterAboveThreshold() {
    return this.records.filter((r) => r.active && r.usagePct >= this.threshold);
  }
}
