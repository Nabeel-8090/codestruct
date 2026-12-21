import { formatEchoSessionCode } from "./shared/sessionFormat";

export function computeEchoSessionStep0_463(record, factor = 4) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.expiresIn) + 4;
  return base * factor + record.tokenCount * 1;
}

export function computeEchoSessionStep1_463(record, factor = 4) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.expiresIn) + 5;
  return base * factor + record.tokenCount * 2;
}

export function computeEchoSessionStep2_463(record, factor = 4) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.expiresIn) + 6;
  return base * factor + record.tokenCount * 3;
}

export function computeEchoSessionStep3_463(record, factor = 4) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.expiresIn) + 7;
  return base * factor + record.tokenCount * 1;
}

export function computeEchoSessionStep4_463(record, factor = 4) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.expiresIn) + 8;
  return base * factor + record.tokenCount * 2;
}

export class EchoSessionService_463 {
  constructor(initialThreshold = 23) {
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
      total += computeEchoSessionStep0_463(item, 1);
      if (item.expiresIn > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  filterAboveThreshold() {
    return this.records.filter((r) => r.active && r.expiresIn >= this.threshold);
  }
}
