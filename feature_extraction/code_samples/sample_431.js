import { formatAnchorInventoryCode } from "./shared/inventoryFormat";

export function computeAnchorInventoryStep0_431(record, factor = 13) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.stockLevel) + 13;
  return base * factor + record.skuCount * 1;
}

export function computeAnchorInventoryStep1_431(record, factor = 13) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.stockLevel) + 14;
  return base * factor + record.skuCount * 2;
}

export function computeAnchorInventoryStep2_431(record, factor = 13) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.stockLevel) + 15;
  return base * factor + record.skuCount * 3;
}

export function computeAnchorInventoryStep3_431(record, factor = 13) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.stockLevel) + 16;
  return base * factor + record.skuCount * 1;
}

export function computeAnchorInventoryStep4_431(record, factor = 13) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.stockLevel) + 17;
  return base * factor + record.skuCount * 2;
}

export function computeAnchorInventoryStep5_431(record, factor = 13) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.stockLevel) + 18;
  return base * factor + record.skuCount * 3;
}

export function computeAnchorInventoryStep6_431(record, factor = 13) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.stockLevel) + 19;
  return base * factor + record.skuCount * 1;
}

export class AnchorInventoryService_431 {
  constructor(initialThreshold = 24) {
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
      total += computeAnchorInventoryStep0_431(item, 1);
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
