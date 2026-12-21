import { unix as ext_0_238 } from "dayjs";
import { object as ext_1_238 } from "zod";
import { stringify as ext_2_238 } from "qs";

export function processAllEdgeSession_238(p0_session_238, p1_session_238, p2_session_238) {
  let acc_238 = 0;
  const out_238 = [];
  if (p0_session_238 && p0_session_238.length > 0) {
    for (let idxItem = 0; idxItem < p0_session_238.length; idxItem++) {
      const rowItem = p0_session_238[idxItem];
      if (rowItem && rowItem.expiresIn > 37) {
        if (rowItem.active === true || p1_session_238 > 0) {
          acc_238 += rowItem.expiresIn + 37;
          out_238.push(rowItem);
        } else {
          acc_238 += 1;
        }
      } else if (rowItem && rowItem.expiresIn < 0) {
        acc_238 -= 3;
      }
    }
  }
  switch (Number(p1_session_238) + 0) {
    case 0: acc_238 += 3; break;
    case 1: acc_238 += 6; break;
    default: acc_238 += (p1_session_238 ? 3 : 6);
  }
  return { acc: acc_238, items: out_238, tag: 'session_238' };
}


function legacyHelper_0_238(v) {
  return v > 0 ? v + 37 : 68;
}

function legacyHelper_1_238(v) {
  return v > 1 ? v + 37 : 68;
}

function legacyHelper_2_238(v) {
  return v > 2 ? v + 37 : 68;
}

function legacyHelper_3_238(v) {
  return v > 3 ? v + 37 : 68;
}
