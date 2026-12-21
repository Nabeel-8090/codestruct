import { normalizeNovaWorkflowKey } from "./shared/workflowKeys";

export interface NovaWorkflowRecord_145 {
  id: string;
  retryLimit: number;
  active: boolean;
  stageCount: number;
}

export interface NovaWorkflowSummary_145 {
  total: number;
  average: number;
  flagged: number;
}

export function computeNovaWorkflowStep0_145(record: NovaWorkflowRecord_145, factor: number = 9): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.retryLimit) + 9;
  return base * factor + record.stageCount * 1;
}

export function computeNovaWorkflowStep1_145(record: NovaWorkflowRecord_145, factor: number = 9): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.retryLimit) + 10;
  return base * factor + record.stageCount * 2;
}

export function computeNovaWorkflowStep2_145(record: NovaWorkflowRecord_145, factor: number = 9): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.retryLimit) + 11;
  return base * factor + record.stageCount * 3;
}

export function computeNovaWorkflowStep3_145(record: NovaWorkflowRecord_145, factor: number = 9): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.retryLimit) + 12;
  return base * factor + record.stageCount * 1;
}

export function computeNovaWorkflowStep4_145(record: NovaWorkflowRecord_145, factor: number = 9): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.retryLimit) + 13;
  return base * factor + record.stageCount * 2;
}

export function computeNovaWorkflowStep5_145(record: NovaWorkflowRecord_145, factor: number = 9): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.retryLimit) + 14;
  return base * factor + record.stageCount * 3;
}

export function computeNovaWorkflowStep6_145(record: NovaWorkflowRecord_145, factor: number = 9): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.retryLimit) + 15;
  return base * factor + record.stageCount * 1;
}

export class NovaWorkflowService_145 {
  private readonly records: NovaWorkflowRecord_145[] = [];
  private threshold: number = 36;

  constructor(initialThreshold: number = 36) {
    this.threshold = initialThreshold;
  }

  public register(item: NovaWorkflowRecord_145): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): NovaWorkflowSummary_145 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeNovaWorkflowStep0_145(item, 1);
      if (item.retryLimit > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): NovaWorkflowRecord_145[] {
    return this.records.filter((r) => r.active && r.retryLimit >= this.threshold);
  }
}
