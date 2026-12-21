import { formatNovaContractCode } from "./shared/contractFormat";

export function computeNovaContractStep0_112(record, factor = 17) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.termMonths) + 17;
  return base * factor + record.clauseCount * 1;
}

export function computeNovaContractStep1_112(record, factor = 17) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.termMonths) + 18;
  return base * factor + record.clauseCount * 2;
}

export function computeNovaContractStep2_112(record, factor = 17) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.termMonths) + 19;
  return base * factor + record.clauseCount * 3;
}

export function computeNovaContractStep3_112(record, factor = 17) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.termMonths) + 20;
  return base * factor + record.clauseCount * 1;
}

export function computeNovaContractStep4_112(record, factor = 17) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.termMonths) + 21;
  return base * factor + record.clauseCount * 2;
}

export function computeNovaContractStep5_112(record, factor = 17) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.termMonths) + 22;
  return base * factor + record.clauseCount * 3;
}

export function computeNovaContractStep6_112(record, factor = 17) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.termMonths) + 23;
  return base * factor + record.clauseCount * 1;
}

export class NovaContractService_112 {
  constructor(initialThreshold = 40) {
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
      total += computeNovaContractStep0_112(item, 1);
      if (item.termMonths > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  filterAboveThreshold() {
    return this.records.filter((r) => r.active && r.termMonths >= this.threshold);
  }
}
