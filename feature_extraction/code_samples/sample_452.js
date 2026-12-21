export function computeEchoShipmentStep0_452(record, factor = 14) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.weightKg) + 14;
  return base * factor + record.parcelCount * 1;
}

export function computeEchoShipmentStep1_452(record, factor = 14) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.weightKg) + 15;
  return base * factor + record.parcelCount * 2;
}

export class EchoShipmentService_452 {
  constructor(initialThreshold = 44) {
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
      total += computeEchoShipmentStep0_452(item, 1);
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
