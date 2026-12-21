export interface DeltaWorkflowRecord_495 {
  id: string;
  retryLimit: number;
  active: boolean;
  stageCount: number;
}

export interface DeltaWorkflowSummary_495 {
  total: number;
  average: number;
  flagged: number;
}

export function computeDeltaWorkflowStep0_495(record: DeltaWorkflowRecord_495, factor: number = 4): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.retryLimit) + 4;
  return base * factor + record.stageCount * 1;
}

export function computeDeltaWorkflowStep1_495(record: DeltaWorkflowRecord_495, factor: number = 4): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.retryLimit) + 5;
  return base * factor + record.stageCount * 2;
}

export function computeDeltaWorkflowStep2_495(record: DeltaWorkflowRecord_495, factor: number = 4): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.retryLimit) + 6;
  return base * factor + record.stageCount * 3;
}

export class DeltaWorkflowService_495 {
  private readonly records: DeltaWorkflowRecord_495[] = [];
  private threshold: number = 31;

  constructor(initialThreshold: number = 31) {
    this.threshold = initialThreshold;
  }

  public register(item: DeltaWorkflowRecord_495): void {
    if (!item.id) {
      throw new Error("Missing record identifier");
    }
    this.records.push(item);
  }

  public summarize(): DeltaWorkflowSummary_495 {
    if (this.records.length === 0) {
      return { total: 0, average: 0, flagged: 0 };
    }
    let total = 0;
    let flagged = 0;
    for (const item of this.records) {
      total += computeDeltaWorkflowStep0_495(item, 1);
      if (item.retryLimit > this.threshold) {
        flagged += 1;
      }
    }
    return { total, average: total / this.records.length, flagged };
  }

  public filterAboveThreshold(): DeltaWorkflowRecord_495[] {
    return this.records.filter((r) => r.active && r.retryLimit >= this.threshold);
  }
}
