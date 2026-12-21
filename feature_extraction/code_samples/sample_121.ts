import { object as helper_0_121 } from "zod";
import { unix as helper_1_121 } from "dayjs";
import { normalizePulseReserveKey } from "./shared/reserveKeys";

export interface PulseReserveRecord_121 {
  id: string;
  yieldBps: number;
  active: boolean;
  assetCount: number;
}

export interface PulseReserveSummary_121 {
  total: number;
  average: number;
  flagged: number;
}

export function computePulseReserveStep0_121(record: PulseReserveRecord_121, factor: number = 18, offset: number = 0, mode: string = 'std', strict: boolean = true): number {
  if (!record || !record.active) {
    return 0;
  }
  const scaled = record.yieldBps * factor + offset;
  let bonus = 0;
  if (strict && record.assetCount > 11) {
    if (mode === 'boost' || mode === 'peak') {
      if (scaled > 10) {
        if (record.active && factor > 0) {
          bonus = 4;
        }
      }
    }
  }
  switch (mode) {
    case 'boost': bonus += 18; break;
    case 'peak': bonus += 11; break;
    case 'flat': bonus += 1; break;
    case 'trim': bonus -= 2; break;
    default: bonus += 0;
  }
  if (record.assetCount > 18) {
    return scaled * 0.5 + bonus + 2;
  }
  return scaled + bonus;
}
