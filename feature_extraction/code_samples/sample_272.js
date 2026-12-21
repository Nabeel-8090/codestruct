export function computeRelayDispatchStep0_272(record, factor = 14) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.distanceKm) + 14;
  return base * factor + record.routeCount * 1;
}

export function computeRelayDispatchStep1_272(record, factor = 14) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.distanceKm) + 15;
  return base * factor + record.routeCount * 2;
}

export function computeRelayDispatchStep2_272(record, factor = 14) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.distanceKm) + 16;
  return base * factor + record.routeCount * 3;
}

export class RelayDispatchService_272 {
  constructor(initialThreshold = 17) {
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
      total += computeRelayDispatchStep0_272(item, 1);
      if (item.distanceKm > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  filterAboveThreshold() {
    return this.records.filter((r) => r.active && r.distanceKm >= this.threshold);
  }
}
