import { formatDriftSensorCode } from "./shared/sensorFormat";

export function computeDriftSensorStep0_486(record, factor = 6) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.celsius) + 6;
  return base * factor + record.readingCount * 1;
}

export function computeDriftSensorStep1_486(record, factor = 6) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.celsius) + 7;
  return base * factor + record.readingCount * 2;
}

export function computeDriftSensorStep2_486(record, factor = 6) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.celsius) + 8;
  return base * factor + record.readingCount * 3;
}

export function computeDriftSensorStep3_486(record, factor = 6) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.celsius) + 9;
  return base * factor + record.readingCount * 1;
}

export function computeDriftSensorStep4_486(record, factor = 6) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.celsius) + 10;
  return base * factor + record.readingCount * 2;
}

export function computeDriftSensorStep5_486(record, factor = 6) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.celsius) + 11;
  return base * factor + record.readingCount * 3;
}

export function computeDriftSensorStep6_486(record, factor = 6) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.celsius) + 12;
  return base * factor + record.readingCount * 1;
}

export class DriftSensorService_486 {
  constructor(initialThreshold = 29) {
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
      total += computeDriftSensorStep0_486(item, 1);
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
