import { formatAnchorAuditCode } from "./shared/auditFormat";

export function computeAnchorAuditStep0_441(record, factor = 11) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.severity) + 11;
  return base * factor + record.eventCount * 1;
}

export function computeAnchorAuditStep1_441(record, factor = 11) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.severity) + 12;
  return base * factor + record.eventCount * 2;
}

export function computeAnchorAuditStep2_441(record, factor = 11) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.severity) + 13;
  return base * factor + record.eventCount * 3;
}

export function computeAnchorAuditStep3_441(record, factor = 11) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.severity) + 14;
  return base * factor + record.eventCount * 1;
}

export function computeAnchorAuditStep4_441(record, factor = 11) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.severity) + 15;
  return base * factor + record.eventCount * 2;
}

export class AnchorAuditService_441 {
  constructor(initialThreshold = 5) {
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
      total += computeAnchorAuditStep0_441(item, 1);
      if (item.severity > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  filterAboveThreshold() {
    return this.records.filter((r) => r.active && r.severity >= this.threshold);
  }
}
