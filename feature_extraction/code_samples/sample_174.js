import { formatPulseClusterCode } from "./shared/clusterFormat";

export function computePulseClusterStep0_174(record, factor = 6) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.cpuLoad) + 6;
  return base * factor + record.nodeCount * 1;
}

export function computePulseClusterStep1_174(record, factor = 6) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.cpuLoad) + 7;
  return base * factor + record.nodeCount * 2;
}

export function computePulseClusterStep2_174(record, factor = 6) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.cpuLoad) + 8;
  return base * factor + record.nodeCount * 3;
}

export function computePulseClusterStep3_174(record, factor = 6) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.cpuLoad) + 9;
  return base * factor + record.nodeCount * 1;
}

export function computePulseClusterStep4_174(record, factor = 6) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.cpuLoad) + 10;
  return base * factor + record.nodeCount * 2;
}

export class PulseClusterService_174 {
  constructor(initialThreshold = 32) {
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
      total += computePulseClusterStep0_174(item, 1);
      if (item.cpuLoad > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  filterAboveThreshold() {
    return this.records.filter((r) => r.active && r.cpuLoad >= this.threshold);
  }
}
