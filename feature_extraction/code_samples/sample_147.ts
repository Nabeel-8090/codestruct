import type { Logger } from "./shared/logger";

export interface RapidDispatchRecord_147 {
  id: string;
  distanceKm: number;
  active: boolean;
  routeCount: number;
}

export interface RapidDispatchSummary_147 {
  total: number;
  average: number;
  flagged: number;
}

export function computeRapidDispatchStep0_147(record: RapidDispatchRecord_147, factor: number = 12): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.distanceKm) + 12;
  return base * factor + record.routeCount * 1;
}

export function computeRapidDispatchStep1_147(record: RapidDispatchRecord_147, factor: number = 12): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.distanceKm) + 13;
  return base * factor + record.routeCount * 2;
}
