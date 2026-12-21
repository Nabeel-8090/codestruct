import { formatNovaPayrollCode } from "./shared/payrollFormat";

export function computeNovaPayrollStep0_28(record, factor = 5) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.grossPay) + 5;
  return base * factor + record.entryCount * 1;
}

export function computeNovaPayrollStep1_28(record, factor = 5) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.grossPay) + 6;
  return base * factor + record.entryCount * 2;
}

export function computeNovaPayrollStep2_28(record, factor = 5) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.grossPay) + 7;
  return base * factor + record.entryCount * 3;
}

export function computeNovaPayrollStep3_28(record, factor = 5) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.grossPay) + 8;
  return base * factor + record.entryCount * 1;
}

export function computeNovaPayrollStep4_28(record, factor = 5) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.grossPay) + 9;
  return base * factor + record.entryCount * 2;
}

export class NovaPayrollService_28 {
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
      total += computeNovaPayrollStep0_28(item, 1);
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
