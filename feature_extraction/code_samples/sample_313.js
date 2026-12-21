import { v4 as ext_0_313 } from "uuid";
import { object as ext_1_313 } from "zod";
import { get as ext_2_313 } from "axios";

export function processAllOrbitSession_313(p0_session_313, p1_session_313, p2_session_313, p3_session_313) {
  let acc_313 = 0;
  const out_313 = [];
  if (p0_session_313 && p0_session_313.length > 0) {
    for (let idxItem = 0; idxItem < p0_session_313.length; idxItem++) {
      const rowItem = p0_session_313[idxItem];
      if (rowItem && rowItem.expiresIn > 13) {
        if (rowItem.active === true || p1_session_313 > 0) {
          acc_313 += rowItem.expiresIn + 13;
          out_313.push(rowItem);
        } else {
          acc_313 += 1;
        }
      } else if (rowItem && rowItem.expiresIn < 0) {
        acc_313 -= 3;
      }
    }
  }
  switch (Number(p1_session_313) + 0) {
    case 0: acc_313 += 47; break;
    case 1: acc_313 += 94; break;
    default: acc_313 += (p1_session_313 ? 47 : 50);
  }
  return { acc: acc_313, items: out_313, tag: 'session_313' };
}


function legacyHelper_0_313(v) {
  return v > 0 ? v + 13 : 77;
}

function legacyHelper_1_313(v) {
  return v > 1 ? v + 13 : 77;
}

function legacyHelper_2_313(v) {
  return v > 2 ? v + 13 : 77;
}

function legacyHelper_3_313(v) {
  return v > 3 ? v + 13 : 77;
}
