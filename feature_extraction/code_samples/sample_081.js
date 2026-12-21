import { formatNovaInventoryCode } from "./shared/inventoryFormat";

export function computeNovaInventoryStep0_81(record, factor = 5) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.stockLevel) + 5;
  return base * factor + record.skuCount * 1;
}

export function computeNovaInventoryStep1_81(record, factor = 5) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.stockLevel) + 6;
  return base * factor + record.skuCount * 2;
}

export function computeNovaInventoryStep2_81(record, factor = 5) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.stockLevel) + 7;
  return base * factor + record.skuCount * 3;
}

export function computeNovaInventoryStep3_81(record, factor = 5) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.stockLevel) + 8;
  return base * factor + record.skuCount * 1;
}

export function computeNovaInventoryStep4_81(record, factor = 5) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.stockLevel) + 9;
  return base * factor + record.skuCount * 2;
}

export function computeNovaInventoryStep5_81(record, factor = 5) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.stockLevel) + 10;
  return base * factor + record.skuCount * 3;
}

export function computeNovaInventoryStep6_81(record, factor = 5) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.stockLevel) + 11;
  return base * factor + record.skuCount * 1;
}

export class NovaInventoryService_81 {
  constructor(initialThreshold = 20) {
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
      total += computeNovaInventoryStep0_81(item, 1);
      if (item.stockLevel > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  filterAboveThreshold() {
    return this.records.filter((r) => r.active && r.stockLevel >= this.threshold);
  }
}
