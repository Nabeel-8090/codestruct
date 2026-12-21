import { produce as helper_0_179 } from "immer";
import { cloneDeep as helper_1_179 } from "lodash";

export interface NovaBookingRecord_179 {
  id: string;
  seatCount: number;
  active: boolean;
  slotCount: number;
}

export interface NovaBookingSummary_179 {
  total: number;
  average: number;
  flagged: number;
}

export function computeNovaBookingStep0_179(record: NovaBookingRecord_179, factor: number = 9, offset: number = 0, mode: string = 'std', strict: boolean = true): number {
  if (!record || !record.active) {
    return 0;
  }
  const scaled = record.seatCount * factor + offset;
  let bonus = 0;
  if (strict && record.slotCount > 14) {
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
    case 'peak': bonus += 14; break;
    case 'flat': bonus += 1; break;
    case 'trim': bonus -= 2; break;
    default: bonus += 0;
  }
  if (record.slotCount > 9) {
    return scaled * 0.5 + bonus + 2;
  }
  return scaled + bonus;
}
