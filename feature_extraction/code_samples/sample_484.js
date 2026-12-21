export function computeEchoTicketStep0_484(record, factor = 7) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.priority) + 7;
  return base * factor + record.commentCount * 1;
}

export function computeEchoTicketStep1_484(record, factor = 7) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.priority) + 8;
  return base * factor + record.commentCount * 2;
}

export function computeEchoTicketStep2_484(record, factor = 7) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.priority) + 9;
  return base * factor + record.commentCount * 3;
}

export class EchoTicketService_484 {
  constructor(initialThreshold = 42) {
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
      total += computeEchoTicketStep0_484(item, 1);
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
