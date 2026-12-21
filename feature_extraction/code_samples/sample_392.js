export function computeDeltaFleetStep0_392(record, factor = 5) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.fuelLiters) + 5;
  return base * factor + record.vehicleCount * 1;
}

export function computeDeltaFleetStep1_392(record, factor = 5) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.fuelLiters) + 6;
  return base * factor + record.vehicleCount * 2;
}

export function computeDeltaFleetStep2_392(record, factor = 5) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.fuelLiters) + 7;
  return base * factor + record.vehicleCount * 3;
}

export class DeltaFleetService_392 {
  constructor(initialThreshold = 12) {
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
      total += computeDeltaFleetStep0_392(item, 1);
      if (item.fuelLiters > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  filterAboveThreshold() {
    return this.records.filter((r) => r.active && r.fuelLiters >= this.threshold);
  }
}
