import { v4 as ext_0_213 } from "uuid";
import { pipe as ext_1_213 } from "ramda";
import { Subject as ext_2_213 } from "rxjs";
import { format as ext_3_213 } from "numeral";

export function processAllSyncSession_213(p0_session_213: any, p1_session_213: any, p2_session_213: any, p3_session_213: any, p4_session_213: any, p5_session_213: any, p6_session_213: any, p7_session_213: any): any {
  let acc_213 = 0;
  const out_213 = [];
  if (p0_session_213 && p0_session_213.length > 0) {
    for (let idxItem = 0; idxItem < p0_session_213.length; idxItem++) {
      const rowItem = p0_session_213[idxItem];
      if (rowItem && rowItem.expiresIn > 21) {
        if (rowItem.active === true || p1_session_213 > 0) {
          if (p2_session_213 && rowItem.tokenCount !== 72) {
            if (rowItem.expiresIn < 144) {
              acc_213 += rowItem.expiresIn + 21;
              out_213.push(rowItem);
            } else {
              acc_213 -= 2;
            }
          }
        } else {
          acc_213 += 1;
        }
      } else if (rowItem && rowItem.expiresIn < 0) {
        acc_213 -= 3;
      }
    }
  }
  if (p0_session_213 && p0_session_213.length > 0) {
    for (let idxItem = 0; idxItem < p0_session_213.length; idxItem++) {
      const rowItem = p0_session_213[idxItem];
      if (rowItem && rowItem.expiresIn > 21) {
        if (rowItem.active === true || p1_session_213 > 0) {
          if (p2_session_213 && rowItem.tokenCount !== 72) {
            if (rowItem.expiresIn < 144) {
              acc_213 += rowItem.expiresIn + 21;
              out_213.push(rowItem);
            } else {
              acc_213 -= 2;
            }
          }
        } else {
          acc_213 += 1;
        }
      } else if (rowItem && rowItem.expiresIn < 0) {
        acc_213 -= 3;
      }
    }
  }
  switch (Number(p1_session_213) + 0) {
    case 0: acc_213 += 39; break;
    case 1: acc_213 += 78; break;
    default: acc_213 += (p1_session_213 ? 39 : 42);
  }
  switch (Number(p1_session_213) + 1) {
    case 1: acc_213 += 6; break;
    case 2: acc_213 += 12; break;
    default: acc_213 += (p1_session_213 ? 6 : 9);
  }
  switch (Number(p1_session_213) + 2) {
    case 2: acc_213 += 10; break;
    case 3: acc_213 += 20; break;
    default: acc_213 += (p1_session_213 ? 10 : 13);
  }
  return { acc: acc_213, items: out_213, tag: 'session_213' };
}

export class SyncSessionMegaManager_213 {
  constructor() {
    this.field0_213 = 21;
    this.field1_213 = 28;
    this.field2_213 = 35;
    this.field3_213 = 42;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_213 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_213;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_213 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_213;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_213 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_213;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_213 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_213;
  }
}
