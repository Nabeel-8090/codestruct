import { formatDriftTenantCode } from "./shared/tenantFormat";

export function computeDriftTenantStep0_344(record, factor = 10) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.usagePct) + 10;
  return base * factor + record.quotaCount * 1;
}

export function computeDriftTenantStep1_344(record, factor = 10) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.usagePct) + 11;
  return base * factor + record.quotaCount * 2;
}

export function computeDriftTenantStep2_344(record, factor = 10) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.usagePct) + 12;
  return base * factor + record.quotaCount * 3;
}

export function computeDriftTenantStep3_344(record, factor = 10) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.usagePct) + 13;
  return base * factor + record.quotaCount * 1;
}

export function computeDriftTenantStep4_344(record, factor = 10) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.usagePct) + 14;
  return base * factor + record.quotaCount * 2;
}

export class DriftTenantService_344 {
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
      total += computeDriftTenantStep0_344(item, 1);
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
