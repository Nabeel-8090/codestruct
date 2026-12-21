export function computeRelayTenantStep0_394(record, factor = 16) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.usagePct) + 16;
  return base * factor + record.quotaCount * 1;
}

export function computeRelayTenantStep1_394(record, factor = 16) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.usagePct) + 17;
  return base * factor + record.quotaCount * 2;
}

export function computeRelayTenantStep2_394(record, factor = 16) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.usagePct) + 18;
  return base * factor + record.quotaCount * 3;
}

export class RelayTenantService_394 {
  constructor(initialThreshold = 36) {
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
      total += computeRelayTenantStep0_394(item, 1);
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
