export function computeFastSensorStep0_36(record, factor = 2) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.celsius) + 2;
  return base * factor + record.readingCount * 1;
}

export function computeFastSensorStep1_36(record, factor = 2) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.celsius) + 3;
  return base * factor + record.readingCount * 2;
}

export function computeFastSensorStep2_36(record, factor = 2) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.celsius) + 4;
  return base * factor + record.readingCount * 3;
}

export class FastSensorService_36 {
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
      total += computeFastSensorStep0_36(item, 1);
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
