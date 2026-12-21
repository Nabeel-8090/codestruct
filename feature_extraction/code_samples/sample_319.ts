import type { Logger } from "./shared/logger";
import { normalizeAnchorTenantKey } from "./shared/tenantKeys";

export interface AnchorTenantRecord_319 {
  id: string;
  usagePct: number;
  active: boolean;
  quotaCount: number;
}

export interface AnchorTenantSummary_319 {
  total: number;
  average: number;
  flagged: number;
}

export function computeAnchorTenantStep0_319(record: AnchorTenantRecord_319, factor: number = 14): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.usagePct) + 14;
  return base * factor + record.quotaCount * 1;
}

export function computeAnchorTenantStep1_319(record: AnchorTenantRecord_319, factor: number = 14): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.usagePct) + 15;
  return base * factor + record.quotaCount * 2;
}

export function computeAnchorTenantStep2_319(record: AnchorTenantRecord_319, factor: number = 14): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.usagePct) + 16;
  return base * factor + record.quotaCount * 3;
}

export function computeAnchorTenantStep3_319(record: AnchorTenantRecord_319, factor: number = 14): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.usagePct) + 17;
  return base * factor + record.quotaCount * 1;
}

export function computeAnchorTenantStep4_319(record: AnchorTenantRecord_319, factor: number = 14): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.usagePct) + 18;
  return base * factor + record.quotaCount * 2;
}

export function computeAnchorTenantStep5_319(record: AnchorTenantRecord_319, factor: number = 14): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.usagePct) + 19;
  return base * factor + record.quotaCount * 3;
}

export function computeAnchorTenantStep6_319(record: AnchorTenantRecord_319, factor: number = 14): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.usagePct) + 20;
  return base * factor + record.quotaCount * 1;
}

export class AnchorTenantService_319 {
  private readonly records: AnchorTenantRecord_319[] = [];
  private threshold: number = 43;

  constructor(initialThreshold: number = 43) {
    this.threshold = initialThreshold;
  }

  public register(item: AnchorTenantRecord_319): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): AnchorTenantSummary_319 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeAnchorTenantStep0_319(item, 1);
      if (item.usagePct > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): AnchorTenantRecord_319[] {
    return this.records.filter((r) => r.active && r.usagePct >= this.threshold);
  }
}
