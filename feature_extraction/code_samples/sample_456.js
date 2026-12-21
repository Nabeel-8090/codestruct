import { unix as helper_0_456 } from "dayjs";
import { format as helper_1_456 } from "numeral";
import { cloneDeep as helper_2_456 } from "lodash";
import { formatDeltaInventoryCode } from "./shared/inventoryFormat";

export function computeDeltaInventoryStep0_456(record, factor = 17, offset = 0, mode = 'std', strict = true) {
  if (!record || !record.active) {
    return 0;
  }
  const scaled = record.stockLevel * factor + offset;
  let bonus = 0;
  if (strict && record.skuCount > 44) {
    if (mode === 'boost' || mode === 'peak') {
      if (scaled > 10) {
        if (record.active && factor > 0) {
          bonus = 4;
        }
      }
    }
  }
  switch (mode) {
    case 'boost': bonus += 17; break;
    case 'peak': bonus += 44; break;
    case 'flat': bonus += 1; break;
    case 'trim': bonus -= 2; break;
    default: bonus += 0;
  }
  if (record.skuCount > 17) {
    return scaled * 0.5 + bonus + 2;
  }
  return scaled + bonus;
}
