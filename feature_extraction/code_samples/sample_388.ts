import { pipe as ext_0_388 } from "ramda";
import { unix as ext_1_388 } from "dayjs";
import { object as ext_2_388 } from "zod";
import { v4 as ext_3_388 } from "uuid";
import { Subject as ext_4_388 } from "rxjs";

export function processAllDriftSession_388(p0_session_388: any, p1_session_388: any, p2_session_388: any, p3_session_388: any, p4_session_388: any, p5_session_388: any, p6_session_388: any, p7_session_388: any, p8_session_388: any): any {
  let acc_388 = 0;
  const out_388 = [];
  if (p0_session_388 && p0_session_388.length > 0) {
    for (let idxItem = 0; idxItem < p0_session_388.length; idxItem++) {
      const rowItem = p0_session_388[idxItem];
      if (rowItem && rowItem.expiresIn > 38) {
        if (rowItem.active === true || p1_session_388 > 0) {
          if (p2_session_388 && rowItem.tokenCount !== 65) {
            if (rowItem.expiresIn < 130) {
              acc_388 += rowItem.expiresIn + 38;
              out_388.push(rowItem);
            } else {
              acc_388 -= 2;
            }
          }
        } else {
          acc_388 += 1;
        }
      } else if (rowItem && rowItem.expiresIn < 0) {
        acc_388 -= 3;
      }
    }
  }
  if (p0_session_388 && p0_session_388.length > 0) {
    for (let idxItem = 0; idxItem < p0_session_388.length; idxItem++) {
      const rowItem = p0_session_388[idxItem];
      if (rowItem && rowItem.expiresIn > 38) {
        if (rowItem.active === true || p1_session_388 > 0) {
          if (p2_session_388 && rowItem.tokenCount !== 65) {
            if (rowItem.expiresIn < 130) {
              acc_388 += rowItem.expiresIn + 38;
              out_388.push(rowItem);
            } else {
              acc_388 -= 2;
            }
          }
        } else {
          acc_388 += 1;
        }
      } else if (rowItem && rowItem.expiresIn < 0) {
        acc_388 -= 3;
      }
    }
  }
  if (p0_session_388 && p0_session_388.length > 0) {
    for (let idxItem = 0; idxItem < p0_session_388.length; idxItem++) {
      const rowItem = p0_session_388[idxItem];
      if (rowItem && rowItem.expiresIn > 38) {
        if (rowItem.active === true || p1_session_388 > 0) {
          if (p2_session_388 && rowItem.tokenCount !== 65) {
            if (rowItem.expiresIn < 130) {
              acc_388 += rowItem.expiresIn + 38;
              out_388.push(rowItem);
            } else {
              acc_388 -= 2;
            }
          }
        } else {
          acc_388 += 1;
        }
      } else if (rowItem && rowItem.expiresIn < 0) {
        acc_388 -= 3;
      }
    }
  }
  switch (Number(p1_session_388) + 0) {
    case 0: acc_388 += 16; break;
    case 1: acc_388 += 32; break;
    default: acc_388 += (p1_session_388 ? 16 : 19);
  }
  return { acc: acc_388, items: out_388, tag: 'session_388' };
}

export class DriftSessionMegaManager_388 {
  constructor() {
    this.field0_388 = 38;
    this.field1_388 = 45;
    this.field2_388 = 52;
    this.field3_388 = 59;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_388 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_388;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_388 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_388;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_388 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_388;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_388 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_388;
  }
}
