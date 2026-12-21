export function computeSmartSensorStep0_61(record, factor = 16) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.celsius) + 16;
  return base * factor + record.readingCount * 1;
}

export function computeSmartSensorStep1_61(record, factor = 16) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.celsius) + 17;
  return base * factor + record.readingCount * 2;
}

export function computeSmartSensorStep2_61(record, factor = 16) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.celsius) + 18;
  return base * factor + record.readingCount * 3;
}

export class SmartSensorService_61 {
  constructor(initialThreshold = 15) {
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
      total += computeSmartSensorStep0_61(item, 1);
      if (item.celsius > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  filterAboveThreshold() {
    return this.records.filter((r) => r.active && r.celsius >= this.threshold);
  }
}
