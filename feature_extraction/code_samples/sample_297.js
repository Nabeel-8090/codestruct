import { formatRelayDispatchCode } from "./shared/dispatchFormat";

export function computeRelayDispatchStep0_297(record, factor = 16) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.distanceKm) + 16;
  return base * factor + record.routeCount * 1;
}

export function computeRelayDispatchStep1_297(record, factor = 16) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.distanceKm) + 17;
  return base * factor + record.routeCount * 2;
}

export function computeRelayDispatchStep2_297(record, factor = 16) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.distanceKm) + 18;
  return base * factor + record.routeCount * 3;
}

export function computeRelayDispatchStep3_297(record, factor = 16) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.distanceKm) + 19;
  return base * factor + record.routeCount * 1;
}

export function computeRelayDispatchStep4_297(record, factor = 16) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.distanceKm) + 20;
  return base * factor + record.routeCount * 2;
}

export class RelayDispatchService_297 {
  constructor(initialThreshold = 28) {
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
      total += computeRelayDispatchStep0_297(item, 1);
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
