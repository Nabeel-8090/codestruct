import { stringify as helper_0_205 } from "qs";
import { unix as helper_1_205 } from "dayjs";
import { format as helper_2_205 } from "numeral";
import { object as helper_3_205 } from "zod";

export function computeSyncTelemetryStep0_205(record, factor = 11, offset = 0, mode = 'std', strict = true) {
  if (!record || !record.active) {
    return 0;
  }
  const scaled = record.latencyMs * factor + offset;
  let bonus = 0;
  if (strict && record.signalCount > 35) {
    if (mode === 'boost' || mode === 'peak') {
      if (scaled > 10) {
        if (record.active && factor > 0) {
          bonus = 4;
        }
      }
    }
  }
  switch (mode) {
    case 'boost': bonus += 11; break;
    case 'peak': bonus += 35; break;
    case 'flat': bonus += 1; break;
    case 'trim': bonus -= 2; break;
    default: bonus += 0;
  }
  if (record.signalCount > 11) {
    return scaled * 0.5 + bonus + 2;
  }
  return scaled + bonus;
}
