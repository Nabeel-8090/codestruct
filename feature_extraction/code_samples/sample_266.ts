import type { Logger } from "./shared/logger";

export interface GridAuditRecord_266 {
  id: string;
  severity: number;
  active: boolean;
  eventCount: number;
}

export interface GridAuditSummary_266 {
  total: number;
  average: number;
  flagged: number;
}

export function computeGridAuditStep0_266(record: GridAuditRecord_266, factor: number = 17): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.severity) + 17;
  return base * factor + record.eventCount * 1;
}

export function computeGridAuditStep1_266(record: GridAuditRecord_266, factor: number = 17): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.severity) + 18;
  return base * factor + record.eventCount * 2;
}
