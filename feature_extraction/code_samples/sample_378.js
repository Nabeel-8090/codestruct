import { formatRelayPayrollCode } from "./shared/payrollFormat";

export function computeRelayPayrollStep0_378(record, factor = 15) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.grossPay) + 15;
  return base * factor + record.entryCount * 1;
}

export function computeRelayPayrollStep1_378(record, factor = 15) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.grossPay) + 16;
  return base * factor + record.entryCount * 2;
}

export function computeRelayPayrollStep2_378(record, factor = 15) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.grossPay) + 17;
  return base * factor + record.entryCount * 3;
}

export function computeRelayPayrollStep3_378(record, factor = 15) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.grossPay) + 18;
  return base * factor + record.entryCount * 1;
}

export function computeRelayPayrollStep4_378(record, factor = 15) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.grossPay) + 19;
  return base * factor + record.entryCount * 2;
}

export class RelayPayrollService_378 {
  constructor(initialThreshold = 7) {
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
      total += computeRelayPayrollStep0_378(item, 1);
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
