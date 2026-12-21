import type { Logger } from "./shared/logger";

export interface DriftProjectRecord_468 {
  id: string;
  hoursLogged: number;
  active: boolean;
  milestoneCount: number;
}

export interface DriftProjectSummary_468 {
  total: number;
  average: number;
  flagged: number;
}

export function computeDriftProjectStep0_468(record: DriftProjectRecord_468, factor: number = 12): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.hoursLogged) + 12;
  return base * factor + record.milestoneCount * 1;
}

export function computeDriftProjectStep1_468(record: DriftProjectRecord_468, factor: number = 12): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.hoursLogged) + 13;
  return base * factor + record.milestoneCount * 2;
}

export class DriftProjectService_468 {
  private readonly records: DriftProjectRecord_468[] = [];
  private threshold: number = 37;

  constructor(initialThreshold: number = 37) {
    this.threshold = initialThreshold;
  }

  public register(item: DriftProjectRecord_468): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): DriftProjectSummary_468 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeDriftProjectStep0_468(item, 1);
      if (item.hoursLogged > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): DriftProjectRecord_468[] {
    return this.records.filter((r) => r.active && r.hoursLogged >= this.threshold);
  }
}
