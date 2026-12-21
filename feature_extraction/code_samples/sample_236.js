import { formatEdgeSensorCode } from "./shared/sensorFormat";

export function computeEdgeSensorStep0_236(record, factor = 15) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.celsius) + 15;
  return base * factor + record.readingCount * 1;
}

export function computeEdgeSensorStep1_236(record, factor = 15) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.celsius) + 16;
  return base * factor + record.readingCount * 2;
}

export function computeEdgeSensorStep2_236(record, factor = 15) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.celsius) + 17;
  return base * factor + record.readingCount * 3;
}

export function computeEdgeSensorStep3_236(record, factor = 15) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.celsius) + 18;
  return base * factor + record.readingCount * 1;
}

export function computeEdgeSensorStep4_236(record, factor = 15) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.celsius) + 19;
  return base * factor + record.readingCount * 2;
}

export class EdgeSensorService_236 {
  constructor(initialThreshold = 41) {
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
      total += computeEdgeSensorStep0_236(item, 1);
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
