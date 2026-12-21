import type { Logger } from "./shared/logger";

export interface DriftAuditRecord_341 {
  id: string;
  severity: number;
  active: boolean;
  eventCount: number;
}

export interface DriftAuditSummary_341 {
  total: number;
  average: number;
  flagged: number;
}

export function computeDriftAuditStep0_341(record: DriftAuditRecord_341, factor: number = 14): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.severity) + 14;
  return base * factor + record.eventCount * 1;
}

export function computeDriftAuditStep1_341(record: DriftAuditRecord_341, factor: number = 14): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.severity) + 15;
  return base * factor + record.eventCount * 2;
}

export function computeDriftAuditStep2_341(record: DriftAuditRecord_341, factor: number = 14): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.severity) + 16;
  return base * factor + record.eventCount * 3;
}

export class DriftAuditService_341 {
  private readonly records: DriftAuditRecord_341[] = [];
  private threshold: number = 40;

  constructor(initialThreshold: number = 40) {
    this.threshold = initialThreshold;
  }

  public register(item: DriftAuditRecord_341): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): DriftAuditSummary_341 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeDriftAuditStep0_341(item, 1);
      if (item.severity > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): DriftAuditRecord_341[] {
    return this.records.filter((r) => r.active && r.severity >= this.threshold);
  }
}
