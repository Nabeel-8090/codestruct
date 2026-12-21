import { formatBeaconBookingCode } from "./shared/bookingFormat";

export function computeBeaconBookingStep0_379(record, factor = 2) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.seatCount) + 2;
  return base * factor + record.slotCount * 1;
}

export function computeBeaconBookingStep1_379(record, factor = 2) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.seatCount) + 3;
  return base * factor + record.slotCount * 2;
}

export function computeBeaconBookingStep2_379(record, factor = 2) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.seatCount) + 4;
  return base * factor + record.slotCount * 3;
}

export function computeBeaconBookingStep3_379(record, factor = 2) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.seatCount) + 5;
  return base * factor + record.slotCount * 1;
}

export function computeBeaconBookingStep4_379(record, factor = 2) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.seatCount) + 6;
  return base * factor + record.slotCount * 2;
}

export function computeBeaconBookingStep5_379(record, factor = 2) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.seatCount) + 7;
  return base * factor + record.slotCount * 3;
}

export function computeBeaconBookingStep6_379(record, factor = 2) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.seatCount) + 8;
  return base * factor + record.slotCount * 1;
}

export class BeaconBookingService_379 {
  constructor(initialThreshold = 17) {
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
      total += computeBeaconBookingStep0_379(item, 1);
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
