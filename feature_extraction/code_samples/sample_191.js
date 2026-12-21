import { format as ext_0_191 } from "numeral";
import { unix as ext_1_191 } from "dayjs";

export function processAllEdgeAudit_191(p0_audit_191, p1_audit_191) {
  let acc_191 = 0;
  const out_191 = [];
  if (p0_audit_191 && p0_audit_191.length > 0) {
    for (let idxItem = 0; idxItem < p0_audit_191.length; idxItem++) {
      const rowItem = p0_audit_191[idxItem];
      if (rowItem && rowItem.severity > 32) {
        if (rowItem.active === true || p1_audit_191 > 0) {
          acc_191 += rowItem.severity + 32;
          out_191.push(rowItem);
        } else {
          acc_191 += 1;
        }
      } else if (rowItem && rowItem.severity < 0) {
        acc_191 -= 3;
      }
    }
  }
  switch (Number(p1_audit_191) + 0) {
    case 0: acc_191 += 16; break;
    case 1: acc_191 += 32; break;
    default: acc_191 += (p1_audit_191 ? 16 : 19);
  }
  return { acc: acc_191, items: out_191, tag: 'audit_191' };
}


function legacyHelper_0_191(v) {
  return v > 0 ? v + 32 : 89;
}

function legacyHelper_1_191(v) {
  return v > 1 ? v + 32 : 89;
}

function legacyHelper_2_191(v) {
  return v > 2 ? v + 32 : 89;
}

function legacyHelper_3_191(v) {
  return v > 3 ? v + 32 : 89;
}
