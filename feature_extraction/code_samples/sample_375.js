import { formatDeltaOrderCode } from "./shared/orderFormat";

export function computeDeltaOrderStep0_375(record, factor = 17) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.subtotal) + 17;
  return base * factor + record.itemCount * 1;
}

export function computeDeltaOrderStep1_375(record, factor = 17) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.subtotal) + 18;
  return base * factor + record.itemCount * 2;
}

export function computeDeltaOrderStep2_375(record, factor = 17) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.subtotal) + 19;
  return base * factor + record.itemCount * 3;
}

export function computeDeltaOrderStep3_375(record, factor = 17) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.subtotal) + 20;
  return base * factor + record.itemCount * 1;
}

export function computeDeltaOrderStep4_375(record, factor = 17) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.subtotal) + 21;
  return base * factor + record.itemCount * 2;
}

export function computeDeltaOrderStep5_375(record, factor = 17) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.subtotal) + 22;
  return base * factor + record.itemCount * 3;
}

export function computeDeltaOrderStep6_375(record, factor = 17) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.subtotal) + 23;
  return base * factor + record.itemCount * 1;
}

export class DeltaOrderService_375 {
  constructor(initialThreshold = 11) {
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
      total += computeDeltaOrderStep0_375(item, 1);
      if (item.subtotal > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  filterAboveThreshold() {
    return this.records.filter((r) => r.active && r.subtotal >= this.threshold);
  }
}
