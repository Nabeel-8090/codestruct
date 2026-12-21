import { formatAnchorBookingCode } from "./shared/bookingFormat";

export function computeAnchorBookingStep0_454(record, factor = 5) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.seatCount) + 5;
  return base * factor + record.slotCount * 1;
}

export function computeAnchorBookingStep1_454(record, factor = 5) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.seatCount) + 6;
  return base * factor + record.slotCount * 2;
}

export function computeAnchorBookingStep2_454(record, factor = 5) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.seatCount) + 7;
  return base * factor + record.slotCount * 3;
}

export function computeAnchorBookingStep3_454(record, factor = 5) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.seatCount) + 8;
  return base * factor + record.slotCount * 1;
}

export function computeAnchorBookingStep4_454(record, factor = 5) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.seatCount) + 9;
  return base * factor + record.slotCount * 2;
}

export class AnchorBookingService_454 {
  constructor(initialThreshold = 39) {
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
      total += computeAnchorBookingStep0_454(item, 1);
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
