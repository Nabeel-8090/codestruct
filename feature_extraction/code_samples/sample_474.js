export function computeEchoClusterStep0_474(record, factor = 14) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.cpuLoad) + 14;
  return base * factor + record.nodeCount * 1;
}

export function computeEchoClusterStep1_474(record, factor = 14) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.cpuLoad) + 15;
  return base * factor + record.nodeCount * 2;
}

export function computeEchoClusterStep2_474(record, factor = 14) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.cpuLoad) + 16;
  return base * factor + record.nodeCount * 3;
}

export class EchoClusterService_474 {
  constructor(initialThreshold = 40) {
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
      total += computeEchoClusterStep0_474(item, 1);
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
