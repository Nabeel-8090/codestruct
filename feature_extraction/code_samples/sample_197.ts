import type { Logger } from "./shared/logger";
import { normalizeEdgeDispatchKey } from "./shared/dispatchKeys";

export interface EdgeDispatchRecord_197 {
  id: string;
  distanceKm: number;
  active: boolean;
  routeCount: number;
}

export interface EdgeDispatchSummary_197 {
  total: number;
  average: number;
  flagged: number;
}

export function computeEdgeDispatchStep0_197(record: EdgeDispatchRecord_197, factor: number = 3): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.distanceKm) + 3;
  return base * factor + record.routeCount * 1;
}

export function computeEdgeDispatchStep1_197(record: EdgeDispatchRecord_197, factor: number = 3): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.distanceKm) + 4;
  return base * factor + record.routeCount * 2;
}

export function computeEdgeDispatchStep2_197(record: EdgeDispatchRecord_197, factor: number = 3): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.distanceKm) + 5;
  return base * factor + record.routeCount * 3;
}

export function computeEdgeDispatchStep3_197(record: EdgeDispatchRecord_197, factor: number = 3): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.distanceKm) + 6;
  return base * factor + record.routeCount * 1;
}

export function computeEdgeDispatchStep4_197(record: EdgeDispatchRecord_197, factor: number = 3): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.distanceKm) + 7;
  return base * factor + record.routeCount * 2;
}

export class EdgeDispatchService_197 {
  private readonly records: EdgeDispatchRecord_197[] = [];
  private threshold: number = 13;

  constructor(initialThreshold: number = 13) {
    this.threshold = initialThreshold;
  }

  public register(item: EdgeDispatchRecord_197): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): EdgeDispatchSummary_197 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeEdgeDispatchStep0_197(item, 1);
      if (item.distanceKm > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): EdgeDispatchRecord_197[] {
    return this.records.filter((r) => r.active && r.distanceKm >= this.threshold);
  }
}
