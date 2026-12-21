import type { Logger } from "./shared/logger";

export interface BeaconWorkflowRecord_420 {
  id: string;
  retryLimit: number;
  active: boolean;
  stageCount: number;
}

export interface BeaconWorkflowSummary_420 {
  total: number;
  average: number;
  flagged: number;
}

export function computeBeaconWorkflowStep0_420(record: BeaconWorkflowRecord_420, factor: number = 17): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.retryLimit) + 17;
  return base * factor + record.stageCount * 1;
}

export function computeBeaconWorkflowStep1_420(record: BeaconWorkflowRecord_420, factor: number = 17): number {
  if (!record || !record.active) {
    return 0;
  }
  const base = Math.max(0, record.retryLimit) + 18;
  return base * factor + record.stageCount * 2;
}
