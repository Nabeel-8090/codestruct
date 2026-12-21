import { formatVaultReserveCode } from "./shared/reserveFormat";

export function computeVaultReserveStep0_446(record, factor = 8) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.yieldBps) + 8;
  return base * factor + record.assetCount * 1;
}

export function computeVaultReserveStep1_446(record, factor = 8) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.yieldBps) + 9;
  return base * factor + record.assetCount * 2;
}

export function computeVaultReserveStep2_446(record, factor = 8) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.yieldBps) + 10;
  return base * factor + record.assetCount * 3;
}

export function computeVaultReserveStep3_446(record, factor = 8) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.yieldBps) + 11;
  return base * factor + record.assetCount * 1;
}

export function computeVaultReserveStep4_446(record, factor = 8) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.yieldBps) + 12;
  return base * factor + record.assetCount * 2;
}

export function computeVaultReserveStep5_446(record, factor = 8) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.yieldBps) + 13;
  return base * factor + record.assetCount * 3;
}

export function computeVaultReserveStep6_446(record, factor = 8) {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.yieldBps) + 14;
  return base * factor + record.assetCount * 1;
}

export class VaultReserveService_446 {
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
      total += computeVaultReserveStep0_446(item, 1);
      if (item.yieldBps > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  filterAboveThreshold() {
    return this.records.filter((r) => r.active && r.yieldBps >= this.threshold);
  }
}
