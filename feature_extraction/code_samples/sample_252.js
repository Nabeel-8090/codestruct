import { formatGridShipmentCode } from "./shared/shipmentFormat";

export function computeGridShipmentStep0_252(record, factor = 8) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.weightKg) + 8;
  return base * factor + record.parcelCount * 1;
}

export function computeGridShipmentStep1_252(record, factor = 8) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.weightKg) + 9;
  return base * factor + record.parcelCount * 2;
}

export function computeGridShipmentStep2_252(record, factor = 8) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.weightKg) + 10;
  return base * factor + record.parcelCount * 3;
}

export function computeGridShipmentStep3_252(record, factor = 8) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.weightKg) + 11;
  return base * factor + record.parcelCount * 1;
}

export function computeGridShipmentStep4_252(record, factor = 8) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.weightKg) + 12;
  return base * factor + record.parcelCount * 2;
}

export class GridShipmentService_252 {
  constructor(initialThreshold = 14) {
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
      total += computeGridShipmentStep0_252(item, 1);
      if (item.weightKg > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  filterAboveThreshold() {
    return this.records.filter((r) => r.active && r.weightKg >= this.threshold);
  }
}
