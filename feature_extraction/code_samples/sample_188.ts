import type { Logger } from "./shared/logger";

export interface OrbitSessionRecord_188 {
  id: string;
  expiresIn: number;
  active: boolean;
  tokenCount: number;
}

export interface OrbitSessionSummary_188 {
  total: number;
  average: number;
  flagged: number;
}

export function computeOrbitSessionStep0_188(record: OrbitSessionRecord_188, factor: number = 10): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.expiresIn) + 10;
  return base * factor + record.tokenCount * 1;
}

export function computeOrbitSessionStep1_188(record: OrbitSessionRecord_188, factor: number = 10): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.expiresIn) + 11;
  return base * factor + record.tokenCount * 2;
}

export function computeOrbitSessionStep2_188(record: OrbitSessionRecord_188, factor: number = 10): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.expiresIn) + 12;
  return base * factor + record.tokenCount * 3;
}

export class OrbitSessionService_188 {
  private readonly records: OrbitSessionRecord_188[] = [];
  private threshold: number = 17;

  constructor(initialThreshold: number = 17) {
    this.threshold = initialThreshold;
  }

  public register(item: OrbitSessionRecord_188): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): OrbitSessionSummary_188 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeOrbitSessionStep0_188(item, 1);
      if (item.expiresIn > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): OrbitSessionRecord_188[] {
    return this.records.filter((r) => r.active && r.expiresIn >= this.threshold);
  }
}
