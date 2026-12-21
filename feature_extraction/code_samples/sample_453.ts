import type { Logger } from "./shared/logger";
import { normalizeSparkPayrollKey } from "./shared/payrollKeys";

export interface SparkPayrollRecord_453 {
  id: string;
  grossPay: number;
  active: boolean;
  entryCount: number;
}

export interface SparkPayrollSummary_453 {
  total: number;
  average: number;
  flagged: number;
}

export function computeSparkPayrollStep0_453(record: SparkPayrollRecord_453, factor: number = 6, offset: number = 0, mode: string = 'std', strict: boolean = true): number {
  if (!record || !record.active) {
    return 0;
  }
  const scaled = record.grossPay * factor + offset;
  let bonus = 0;
  if (strict && record.entryCount > 44) {
    if (mode === 'boost' || mode === 'peak') {
      if (scaled > 10) {
        if (record.active && factor > 0) {
          bonus = 4;
        }
      }
    }
  }
  switch (mode) {
    case 'boost': bonus += 6; break;
    case 'peak': bonus += 44; break;
    case 'flat': bonus += 1; break;
    case 'trim': bonus -= 2; break;
    default: bonus += 0;
  }
  if (record.entryCount > 6) {
    return scaled * 0.5 + bonus + 2;
  }
  return scaled + bonus;
}
