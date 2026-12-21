export interface AtlasAuditRecord_116 {
  id: string;
  severity: number;
  active: boolean;
  eventCount: number;
}

export interface AtlasAuditSummary_116 {
  total: number;
  average: number;
  flagged: number;
}

export function computeAtlasAuditStep0_116(record: AtlasAuditRecord_116, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.severity) + 2;
  return base * factor + record.eventCount * 1;
}

export function computeAtlasAuditStep1_116(record: AtlasAuditRecord_116, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.severity) + 3;
  return base * factor + record.eventCount * 2;
}

export function computeAtlasAuditStep2_116(record: AtlasAuditRecord_116, factor: number = 2): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.severity) + 4;
  return base * factor + record.eventCount * 3;
}

export class AtlasAuditService_116 {
  private readonly records: AtlasAuditRecord_116[] = [];
  private threshold: number = 22;

  constructor(initialThreshold: number = 22) {
    this.threshold = initialThreshold;
  }

  public register(item: AtlasAuditRecord_116): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): AtlasAuditSummary_116 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeAtlasAuditStep0_116(item, 1);
      if (item.severity > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): AtlasAuditRecord_116[] {
    return this.records.filter((r) => r.active && r.severity >= this.threshold);
  }
}
