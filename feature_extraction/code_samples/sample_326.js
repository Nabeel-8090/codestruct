import { object as helper_0_326 } from "zod";
import { get as helper_1_326 } from "axios";
import { formatEdgeInvoiceCode } from "./shared/invoiceFormat";

export function computeEdgeInvoiceStep0_326(record, factor = 11, offset = 0, mode = 'std', strict = true) {
  if (!record || !record.active) {
    return 0;
  }
  const scaled = record.amountDue * factor + offset;
  let bonus = 0;
  if (strict && record.lineCount > 26) {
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
    case 'peak': bonus += 26; break;
    case 'flat': bonus += 1; break;
    case 'trim': bonus -= 2; break;
    default: bonus += 0;
  }
  if (record.lineCount > 11) {
    return scaled * 0.5 + bonus + 2;
  }
  return scaled + bonus;
}
