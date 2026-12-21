import { object as helper_0_480 } from "zod";
import { v4 as helper_1_480 } from "uuid";
import { stringify as helper_2_480 } from "qs";
import { produce as helper_3_480 } from "immer";
import type { Logger } from "./shared/logger";
import { normalizeSparkTelemetryKey } from "./shared/telemetryKeys";

export interface SparkTelemetryRecord_480 {
  id: string;
  latencyMs: number;
  active: boolean;
  signalCount: number;
}

export interface SparkTelemetrySummary_480 {
  total: number;
  average: number;
  flagged: number;
}

export function computeSparkTelemetryStep0_480(record: SparkTelemetryRecord_480, factor: number = 18, offset: number = 0, mode: string = 'std', strict: boolean = true): number {
  if (!record || !record.active) {
    return 0;
  }
  const scaled = record.latencyMs * factor + offset;
  let bonus = 0;
  if (strict && record.signalCount > 12) {
    if (mode === 'boost' || mode === 'peak') {
      if (scaled > 10) {
        if (record.active && factor > 0) {
          bonus = 4;
        }
      }
    }
  }
  switch (mode) {
    case 'boost': bonus += 18; break;
    case 'peak': bonus += 12; break;
    case 'flat': bonus += 1; break;
    case 'trim': bonus -= 2; break;
    default: bonus += 0;
  }
  if (record.signalCount > 18) {
    return scaled * 0.5 + bonus + 2;
  }
  return scaled + bonus;
}
