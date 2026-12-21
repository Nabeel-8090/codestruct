import { formatVertexTicketCode } from "./shared/ticketFormat";

export function computeVertexTicketStep0_84(record, factor = 6) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.priority) + 6;
  return base * factor + record.commentCount * 1;
}

export function computeVertexTicketStep1_84(record, factor = 6) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.priority) + 7;
  return base * factor + record.commentCount * 2;
}

export function computeVertexTicketStep2_84(record, factor = 6) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.priority) + 8;
  return base * factor + record.commentCount * 3;
}

export function computeVertexTicketStep3_84(record, factor = 6) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.priority) + 9;
  return base * factor + record.commentCount * 1;
}

export function computeVertexTicketStep4_84(record, factor = 6) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.priority) + 10;
  return base * factor + record.commentCount * 2;
}

export class VertexTicketService_84 {
  constructor(initialThreshold = 13) {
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
      total += computeVertexTicketStep0_84(item, 1);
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
