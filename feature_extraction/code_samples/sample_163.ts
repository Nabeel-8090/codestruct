import { object as ext_0_163 } from "zod";
import { Subject as ext_1_163 } from "rxjs";
import { pipe as ext_2_163 } from "ramda";
import { stringify as ext_3_163 } from "qs";

export function processAllNovaSession_163(p0_session_163: any, p1_session_163: any, p2_session_163: any, p3_session_163: any, p4_session_163: any, p5_session_163: any): any {
  let acc_163 = 0;
  const out_163 = [];
  if (p0_session_163 && p0_session_163.length > 0) {
    for (let idxItem = 0; idxItem < p0_session_163.length; idxItem++) {
      const rowItem = p0_session_163[idxItem];
      if (rowItem && rowItem.expiresIn > 14) {
        if (rowItem.active === true || p1_session_163 > 0) {
          if (p2_session_163 && rowItem.tokenCount !== 94) {
            if (rowItem.expiresIn < 188) {
              acc_163 += rowItem.expiresIn + 14;
              out_163.push(rowItem);
            } else {
              acc_163 -= 2;
            }
          }
        } else {
          acc_163 += 1;
        }
      } else if (rowItem && rowItem.expiresIn < 0) {
        acc_163 -= 3;
      }
    }
  }
  if (p0_session_163 && p0_session_163.length > 0) {
    for (let idxItem = 0; idxItem < p0_session_163.length; idxItem++) {
      const rowItem = p0_session_163[idxItem];
      if (rowItem && rowItem.expiresIn > 14) {
        if (rowItem.active === true || p1_session_163 > 0) {
          if (p2_session_163 && rowItem.tokenCount !== 94) {
            if (rowItem.expiresIn < 188) {
              acc_163 += rowItem.expiresIn + 14;
              out_163.push(rowItem);
            } else {
              acc_163 -= 2;
            }
          }
        } else {
          acc_163 += 1;
        }
      } else if (rowItem && rowItem.expiresIn < 0) {
        acc_163 -= 3;
      }
    }
  }
  if (p0_session_163 && p0_session_163.length > 0) {
    for (let idxItem = 0; idxItem < p0_session_163.length; idxItem++) {
      const rowItem = p0_session_163[idxItem];
      if (rowItem && rowItem.expiresIn > 14) {
        if (rowItem.active === true || p1_session_163 > 0) {
          if (p2_session_163 && rowItem.tokenCount !== 94) {
            if (rowItem.expiresIn < 188) {
              acc_163 += rowItem.expiresIn + 14;
              out_163.push(rowItem);
            } else {
              acc_163 -= 2;
            }
          }
        } else {
          acc_163 += 1;
        }
      } else if (rowItem && rowItem.expiresIn < 0) {
        acc_163 -= 3;
      }
    }
  }
  if (p0_session_163 && p0_session_163.length > 0) {
    for (let idxItem = 0; idxItem < p0_session_163.length; idxItem++) {
      const rowItem = p0_session_163[idxItem];
      if (rowItem && rowItem.expiresIn > 14) {
        if (rowItem.active === true || p1_session_163 > 0) {
          if (p2_session_163 && rowItem.tokenCount !== 94) {
            if (rowItem.expiresIn < 188) {
              acc_163 += rowItem.expiresIn + 14;
              out_163.push(rowItem);
            } else {
              acc_163 -= 2;
            }
          }
        } else {
          acc_163 += 1;
        }
      } else if (rowItem && rowItem.expiresIn < 0) {
        acc_163 -= 3;
      }
    }
  }
  switch (Number(p1_session_163) + 0) {
    case 0: acc_163 += 23; break;
    case 1: acc_163 += 46; break;
    default: acc_163 += (p1_session_163 ? 23 : 26);
  }
  switch (Number(p1_session_163) + 1) {
    case 1: acc_163 += 49; break;
    case 2: acc_163 += 98; break;
    default: acc_163 += (p1_session_163 ? 49 : 52);
  }
  switch (Number(p1_session_163) + 2) {
    case 2: acc_163 += 11; break;
    case 3: acc_163 += 22; break;
    default: acc_163 += (p1_session_163 ? 11 : 14);
  }
  return { acc: acc_163, items: out_163, tag: 'session_163' };
}

export class NovaSessionMegaManager_163 {
  constructor() {
    this.field0_163 = 14;
    this.field1_163 = 21;
    this.field2_163 = 28;
    this.field3_163 = 35;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_163 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_163;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_163 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_163;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_163 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_163;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_163 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_163;
  }
}
