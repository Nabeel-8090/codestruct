export function computeSparkShipmentStep0_352(record, factor = 18) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.weightKg) + 18;
  return base * factor + record.parcelCount * 1;
}

export function computeSparkShipmentStep1_352(record, factor = 18) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.weightKg) + 19;
  return base * factor + record.parcelCount * 2;
}

export function computeSparkShipmentStep2_352(record, factor = 18) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.weightKg) + 20;
  return base * factor + record.parcelCount * 3;
}

export class SparkShipmentService_352 {
  constructor(initialThreshold = 45) {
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
      total += computeSparkShipmentStep0_352(item, 1);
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
