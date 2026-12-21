import type { Logger } from "./shared/logger";
import { normalizeAnchorProjectKey } from "./shared/projectKeys";

export interface AnchorProjectRecord_493 {
  id: string;
  hoursLogged: number;
  active: boolean;
  milestoneCount: number;
}

export interface AnchorProjectSummary_493 {
  total: number;
  average: number;
  flagged: number;
}

export function computeAnchorProjectStep0_493(record: AnchorProjectRecord_493, factor: number = 15): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.hoursLogged) + 15;
  return base * factor + record.milestoneCount * 1;
}

export function computeAnchorProjectStep1_493(record: AnchorProjectRecord_493, factor: number = 15): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.hoursLogged) + 16;
  return base * factor + record.milestoneCount * 2;
}

export function computeAnchorProjectStep2_493(record: AnchorProjectRecord_493, factor: number = 15): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.hoursLogged) + 17;
  return base * factor + record.milestoneCount * 3;
}

export function computeAnchorProjectStep3_493(record: AnchorProjectRecord_493, factor: number = 15): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.hoursLogged) + 18;
  return base * factor + record.milestoneCount * 1;
}

export function computeAnchorProjectStep4_493(record: AnchorProjectRecord_493, factor: number = 15): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.hoursLogged) + 19;
  return base * factor + record.milestoneCount * 2;
}

export class AnchorProjectService_493 {
  private readonly records: AnchorProjectRecord_493[] = [];
  private threshold: number = 13;

  constructor(initialThreshold: number = 13) {
    this.threshold = initialThreshold;
  }

  public register(item: AnchorProjectRecord_493): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): AnchorProjectSummary_493 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeAnchorProjectStep0_493(item, 1);
      if (item.hoursLogged > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): AnchorProjectRecord_493[] {
    return this.records.filter((r) => r.active && r.hoursLogged >= this.threshold);
  }
}
