import type { Logger } from "./shared/logger";

export interface DeltaAuditRecord_466 {
  id: string;
  severity: number;
  active: boolean;
  eventCount: number;
}

export interface DeltaAuditSummary_466 {
  total: number;
  average: number;
  flagged: number;
}

export function computeDeltaAuditStep0_466(record: DeltaAuditRecord_466, factor: number = 7): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.severity) + 7;
  return base * factor + record.eventCount * 1;
}

export function computeDeltaAuditStep1_466(record: DeltaAuditRecord_466, factor: number = 7): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.severity) + 8;
  return base * factor + record.eventCount * 2;
}

export function computeDeltaAuditStep2_466(record: DeltaAuditRecord_466, factor: number = 7): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.severity) + 9;
  return base * factor + record.eventCount * 3;
}

export class DeltaAuditService_466 {
  private readonly records: DeltaAuditRecord_466[] = [];
  private threshold: number = 23;

  constructor(initialThreshold: number = 23) {
    this.threshold = initialThreshold;
  }

  public register(item: DeltaAuditRecord_466): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): DeltaAuditSummary_466 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeDeltaAuditStep0_466(item, 1);
      if (item.severity > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): DeltaAuditRecord_466[] {
    return this.records.filter((r) => r.active && r.severity >= this.threshold);
  }
}
