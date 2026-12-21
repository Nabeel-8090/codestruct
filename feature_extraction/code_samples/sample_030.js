import { formatPeakTelemetryCode } from "./shared/telemetryFormat";

export function computePeakTelemetryStep0_30(record, factor = 4) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.latencyMs) + 4;
  return base * factor + record.signalCount * 1;
}

export function computePeakTelemetryStep1_30(record, factor = 4) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.latencyMs) + 5;
  return base * factor + record.signalCount * 2;
}

export function computePeakTelemetryStep2_30(record, factor = 4) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.latencyMs) + 6;
  return base * factor + record.signalCount * 3;
}

export function computePeakTelemetryStep3_30(record, factor = 4) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.latencyMs) + 7;
  return base * factor + record.signalCount * 1;
}

export function computePeakTelemetryStep4_30(record, factor = 4) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.latencyMs) + 8;
  return base * factor + record.signalCount * 2;
}

export class PeakTelemetryService_30 {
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
      total += computePeakTelemetryStep0_30(item, 1);
      if (item.latencyMs > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  filterAboveThreshold() {
    return this.records.filter((r) => r.active && r.latencyMs >= this.threshold);
  }
}
