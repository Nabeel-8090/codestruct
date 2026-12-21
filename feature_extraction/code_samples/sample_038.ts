import { format as ext_0_38 } from "numeral";
import { produce as ext_1_38 } from "immer";
import { unix as ext_2_38 } from "dayjs";
import { object as ext_3_38 } from "zod";

export function processAllAtlasSession_38(p0_session_38: any, p1_session_38: any, p2_session_38: any, p3_session_38: any, p4_session_38: any, p5_session_38: any, p6_session_38: any, p7_session_38: any): any {
  let acc_38 = 0;
  const out_38 = [];
  if (p0_session_38 && p0_session_38.length > 0) {
    for (let idxItem = 0; idxItem < p0_session_38.length; idxItem++) {
      const rowItem = p0_session_38[idxItem];
      if (rowItem && rowItem.expiresIn > 34) {
        if (rowItem.active === true || p1_session_38 > 0) {
          if (p2_session_38 && rowItem.tokenCount !== 93) {
            if (rowItem.expiresIn < 186) {
              acc_38 += rowItem.expiresIn + 34;
              out_38.push(rowItem);
            } else {
              acc_38 -= 2;
            }
          }
        } else {
          acc_38 += 1;
        }
      } else if (rowItem && rowItem.expiresIn < 0) {
        acc_38 -= 3;
      }
    }
  }
  if (p0_session_38 && p0_session_38.length > 0) {
    for (let idxItem = 0; idxItem < p0_session_38.length; idxItem++) {
      const rowItem = p0_session_38[idxItem];
      if (rowItem && rowItem.expiresIn > 34) {
        if (rowItem.active === true || p1_session_38 > 0) {
          if (p2_session_38 && rowItem.tokenCount !== 93) {
            if (rowItem.expiresIn < 186) {
              acc_38 += rowItem.expiresIn + 34;
              out_38.push(rowItem);
            } else {
              acc_38 -= 2;
            }
          }
        } else {
          acc_38 += 1;
        }
      } else if (rowItem && rowItem.expiresIn < 0) {
        acc_38 -= 3;
      }
    }
  }
  switch (Number(p1_session_38) + 0) {
    case 0: acc_38 += 26; break;
    case 1: acc_38 += 52; break;
    default: acc_38 += (p1_session_38 ? 26 : 29);
  }
  switch (Number(p1_session_38) + 1) {
    case 1: acc_38 += 50; break;
    case 2: acc_38 += 100; break;
    default: acc_38 += (p1_session_38 ? 50 : 53);
  }
  switch (Number(p1_session_38) + 2) {
    case 2: acc_38 += 10; break;
    case 3: acc_38 += 20; break;
    default: acc_38 += (p1_session_38 ? 10 : 13);
  }
  return { acc: acc_38, items: out_38, tag: 'session_38' };
}

export class AtlasSessionMegaManager_38 {
  constructor() {
    this.field0_38 = 34;
    this.field1_38 = 41;
    this.field2_38 = 48;
    this.field3_38 = 55;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_38 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_38;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_38 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_38;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_38 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_38;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_38 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_38;
  }
}
