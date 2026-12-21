import type { Logger } from "./shared/logger";
import { normalizeEdgeSessionKey } from "./shared/sessionKeys";

export interface EdgeSessionRecord_263 {
  id: string;
  expiresIn: number;
  active: boolean;
  tokenCount: number;
}

export interface EdgeSessionSummary_263 {
  total: number;
  average: number;
  flagged: number;
}

export function computeEdgeSessionStep0_263(record: EdgeSessionRecord_263, factor: number = 4): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.expiresIn) + 4;
  return base * factor + record.tokenCount * 1;
}

export function computeEdgeSessionStep1_263(record: EdgeSessionRecord_263, factor: number = 4): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.expiresIn) + 5;
  return base * factor + record.tokenCount * 2;
}

export function computeEdgeSessionStep2_263(record: EdgeSessionRecord_263, factor: number = 4): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.expiresIn) + 6;
  return base * factor + record.tokenCount * 3;
}

export function computeEdgeSessionStep3_263(record: EdgeSessionRecord_263, factor: number = 4): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.expiresIn) + 7;
  return base * factor + record.tokenCount * 1;
}

export function computeEdgeSessionStep4_263(record: EdgeSessionRecord_263, factor: number = 4): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.expiresIn) + 8;
  return base * factor + record.tokenCount * 2;
}

export class EdgeSessionService_263 {
  private readonly records: EdgeSessionRecord_263[] = [];
  private threshold: number = 35;

  constructor(initialThreshold: number = 35) {
    this.threshold = initialThreshold;
  }

  public register(item: EdgeSessionRecord_263): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): EdgeSessionSummary_263 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeEdgeSessionStep0_263(item, 1);
      if (item.expiresIn > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): EdgeSessionRecord_263[] {
    return this.records.filter((r) => r.active && r.expiresIn >= this.threshold);
  }
}
