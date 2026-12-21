import type { Logger } from "./shared/logger";

export interface MetroAuditRecord_216 {
  id: string;
  severity: number;
  active: boolean;
  eventCount: number;
}

export interface MetroAuditSummary_216 {
  total: number;
  average: number;
  flagged: number;
}

export function computeMetroAuditStep0_216(record: MetroAuditRecord_216, factor: number = 7): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.severity) + 7;
  return base * factor + record.eventCount * 1;
}

export function computeMetroAuditStep1_216(record: MetroAuditRecord_216, factor: number = 7): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.severity) + 8;
  return base * factor + record.eventCount * 2;
}

export function computeMetroAuditStep2_216(record: MetroAuditRecord_216, factor: number = 7): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.severity) + 9;
  return base * factor + record.eventCount * 3;
}

export class MetroAuditService_216 {
  private readonly records: MetroAuditRecord_216[] = [];
  private threshold: number = 28;

  constructor(initialThreshold: number = 28) {
    this.threshold = initialThreshold;
  }

  public register(item: MetroAuditRecord_216): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): MetroAuditSummary_216 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeMetroAuditStep0_216(item, 1);
      if (item.severity > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): MetroAuditRecord_216[] {
    return this.records.filter((r) => r.active && r.severity >= this.threshold);
  }
}
