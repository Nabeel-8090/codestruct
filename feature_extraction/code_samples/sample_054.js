export function computePeakBookingStep0_54(record, factor = 12) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.seatCount) + 12;
  return base * factor + record.slotCount * 1;
}

export function computePeakBookingStep1_54(record, factor = 12) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.seatCount) + 13;
  return base * factor + record.slotCount * 2;
}

export function computePeakBookingStep2_54(record, factor = 12) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.seatCount) + 14;
  return base * factor + record.slotCount * 3;
}

export class PeakBookingService_54 {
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
      total += computePeakBookingStep0_54(item, 1);
      if (item.seatCount > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  filterAboveThreshold() {
    return this.records.filter((r) => r.active && r.seatCount >= this.threshold);
  }
}
