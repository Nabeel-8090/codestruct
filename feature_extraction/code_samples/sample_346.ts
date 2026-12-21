import { stringify as helper_0_346 } from "qs";
import { cloneDeep as helper_1_346 } from "lodash";
import { get as helper_2_346 } from "axios";
import type { Logger } from "./shared/logger";

export interface AnchorReserveRecord_346 {
  id: string;
  yieldBps: number;
  active: boolean;
  assetCount: number;
}

export interface AnchorReserveSummary_346 {
  total: number;
  average: number;
  flagged: number;
}

export function computeAnchorReserveStep0_346(record: AnchorReserveRecord_346, factor: number = 2, offset: number = 0, mode: string = 'std', strict: boolean = true): number {
  if (!record || !record.active) {
    return 0;
  }
  const scaled = record.yieldBps * factor + offset;
  let bonus = 0;
  if (strict && record.assetCount > 33) {
    if (mode === 'boost' || mode === 'peak') {
      if (scaled > 10) {
        if (record.active && factor > 0) {
          bonus = 4;
        }
      }
    }
  }
  switch (mode) {
    case 'boost': bonus += 2; break;
    case 'peak': bonus += 33; break;
    case 'flat': bonus += 1; break;
    case 'trim': bonus -= 2; break;
    default: bonus += 0;
  }
  if (record.assetCount > 2) {
    return scaled * 0.5 + bonus + 2;
  }
  return scaled + bonus;
}
