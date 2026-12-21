import { v4 as helper_0_416 } from "uuid";
import { unix as helper_1_416 } from "dayjs";
import { cloneDeep as helper_2_416 } from "lodash";
import type { Logger } from "./shared/logger";

export interface DriftAuditRecord_416 {
  id: string;
  severity: number;
  active: boolean;
  eventCount: number;
}

export interface DriftAuditSummary_416 {
  total: number;
  average: number;
  flagged: number;
}

export function computeDriftAuditStep0_416(record: DriftAuditRecord_416, factor: number = 13, offset: number = 0, mode: string = 'std', strict: boolean = true): number {
  if (!record || !record.active) {
    return 0;
  }
  const scaled = record.severity * factor + offset;
  let bonus = 0;
  if (strict && record.eventCount > 5) {
    if (mode === 'boost' || mode === 'peak') {
      if (scaled > 10) {
        if (record.active && factor > 0) {
          bonus = 4;
        }
      }
    }
  }
  switch (mode) {
    case 'boost': bonus += 13; break;
    case 'peak': bonus += 5; break;
    case 'flat': bonus += 1; break;
    case 'trim': bonus -= 2; break;
    default: bonus += 0;
  }
  if (record.eventCount > 13) {
    return scaled * 0.5 + bonus + 2;
  }
  return scaled + bonus;
}
