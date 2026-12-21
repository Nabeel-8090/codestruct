import { Subject as helper_0_310 } from "rxjs";
import { format as helper_1_310 } from "numeral";

export function computeVaultPatientStep0_310(record, factor = 18, offset = 0, mode = 'std', strict = true) {
  if (!record || !record.active) {
    return 0;
  }
  const scaled = record.triageScore * factor + offset;
  let bonus = 0;
  if (strict && record.visitCount > 19) {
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
    case 'peak': bonus += 19; break;
    case 'flat': bonus += 1; break;
    case 'trim': bonus -= 2; break;
    default: bonus += 0;
  }
  if (record.visitCount > 18) {
    return scaled * 0.5 + bonus + 2;
  }
  return scaled + bonus;
}
