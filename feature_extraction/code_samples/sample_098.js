import { formatPeakBillingCode } from "./shared/billingFormat";

export function computePeakBillingStep0_98(record, factor = 5) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.taxRate) + 5;
  return base * factor + record.cycleCount * 1;
}

export function computePeakBillingStep1_98(record, factor = 5) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.taxRate) + 6;
  return base * factor + record.cycleCount * 2;
}

export function computePeakBillingStep2_98(record, factor = 5) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.taxRate) + 7;
  return base * factor + record.cycleCount * 3;
}

export function computePeakBillingStep3_98(record, factor = 5) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.taxRate) + 8;
  return base * factor + record.cycleCount * 1;
}

export function computePeakBillingStep4_98(record, factor = 5) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.taxRate) + 9;
  return base * factor + record.cycleCount * 2;
}

export function computePeakBillingStep5_98(record, factor = 5) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.taxRate) + 10;
  return base * factor + record.cycleCount * 3;
}

export function computePeakBillingStep6_98(record, factor = 5) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.taxRate) + 11;
  return base * factor + record.cycleCount * 1;
}

export class PeakBillingService_98 {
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
      total += computePeakBillingStep0_98(item, 1);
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
