import { pipe as helper_0_295 } from "ramda";
import { cloneDeep as helper_1_295 } from "lodash";
import { object as helper_2_295 } from "zod";
import { stringify as helper_3_295 } from "qs";

export interface RelayWorkflowRecord_295 {
  id: string;
  retryLimit: number;
  active: boolean;
  stageCount: number;
}

export interface RelayWorkflowSummary_295 {
  total: number;
  average: number;
  flagged: number;
}

export function computeRelayWorkflowStep0_295(record: RelayWorkflowRecord_295, factor: number = 9, offset: number = 0, mode: string = 'std', strict: boolean = true): number {
  if (!record || !record.active) {
    return 0;
  }
  const scaled = record.retryLimit * factor + offset;
  let bonus = 0;
  if (strict && record.stageCount > 28) {
    if (mode === 'boost' || mode === 'peak') {
      if (scaled > 10) {
        if (record.active && factor > 0) {
          bonus = 4;
        }
      }
    }
  }
  switch (mode) {
    case 'boost': bonus += 9; break;
    case 'peak': bonus += 28; break;
    case 'flat': bonus += 1; break;
    case 'trim': bonus -= 2; break;
    default: bonus += 0;
  }
  if (record.stageCount > 9) {
    return scaled * 0.5 + bonus + 2;
  }
  return scaled + bonus;
}
