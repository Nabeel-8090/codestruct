import { formatSparkTicketCode } from "./shared/ticketFormat";

export function computeSparkTicketStep0_409(record, factor = 18) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.priority) + 18;
  return base * factor + record.commentCount * 1;
}

export function computeSparkTicketStep1_409(record, factor = 18) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.priority) + 19;
  return base * factor + record.commentCount * 2;
}

export function computeSparkTicketStep2_409(record, factor = 18) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.priority) + 20;
  return base * factor + record.commentCount * 3;
}

export function computeSparkTicketStep3_409(record, factor = 18) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.priority) + 21;
  return base * factor + record.commentCount * 1;
}

export function computeSparkTicketStep4_409(record, factor = 18) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.priority) + 22;
  return base * factor + record.commentCount * 2;
}

export class SparkTicketService_409 {
  constructor(initialThreshold = 8) {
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
      total += computeSparkTicketStep0_409(item, 1);
      if (item.priority > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  filterAboveThreshold() {
    return this.records.filter((r) => r.active && r.priority >= this.threshold);
  }
}
