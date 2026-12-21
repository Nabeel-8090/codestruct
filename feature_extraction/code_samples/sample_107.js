import { formatNovaAccountCode } from "./shared/accountFormat";

export function computeNovaAccountStep0_107(record, factor = 4) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.balance) + 4;
  return base * factor + record.ledgerCount * 1;
}

export function computeNovaAccountStep1_107(record, factor = 4) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.balance) + 5;
  return base * factor + record.ledgerCount * 2;
}

export function computeNovaAccountStep2_107(record, factor = 4) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.balance) + 6;
  return base * factor + record.ledgerCount * 3;
}

export function computeNovaAccountStep3_107(record, factor = 4) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.balance) + 7;
  return base * factor + record.ledgerCount * 1;
}

export function computeNovaAccountStep4_107(record, factor = 4) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.balance) + 8;
  return base * factor + record.ledgerCount * 2;
}

export class NovaAccountService_107 {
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
      total += computeNovaAccountStep0_107(item, 1);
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
