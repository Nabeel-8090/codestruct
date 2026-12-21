import { get as ext_0_363 } from "axios";
import { cloneDeep as ext_1_363 } from "lodash";
import { produce as ext_2_363 } from "immer";
import { Subject as ext_3_363 } from "rxjs";
import { v4 as ext_4_363 } from "uuid";
import { format as ext_5_363 } from "numeral";

export function processAllEdgeSession_363(p0_session_363: any, p1_session_363: any, p2_session_363: any, p3_session_363: any, p4_session_363: any, p5_session_363: any, p6_session_363: any, p7_session_363: any): any {
  let acc_363 = 0;
  const out_363 = [];
  if (p0_session_363 && p0_session_363.length > 0) {
    for (let idxItem = 0; idxItem < p0_session_363.length; idxItem++) {
      const rowItem = p0_session_363[idxItem];
      if (rowItem && rowItem.expiresIn > 33) {
        if (rowItem.active === true || p1_session_363 > 0) {
          if (p2_session_363 && rowItem.tokenCount !== 89) {
            if (rowItem.expiresIn < 178) {
              acc_363 += rowItem.expiresIn + 33;
              out_363.push(rowItem);
            } else {
              acc_363 -= 2;
            }
          }
        } else {
          acc_363 += 1;
        }
      } else if (rowItem && rowItem.expiresIn < 0) {
        acc_363 -= 3;
      }
    }
  }
  if (p0_session_363 && p0_session_363.length > 0) {
    for (let idxItem = 0; idxItem < p0_session_363.length; idxItem++) {
      const rowItem = p0_session_363[idxItem];
      if (rowItem && rowItem.expiresIn > 33) {
        if (rowItem.active === true || p1_session_363 > 0) {
          if (p2_session_363 && rowItem.tokenCount !== 89) {
            if (rowItem.expiresIn < 178) {
              acc_363 += rowItem.expiresIn + 33;
              out_363.push(rowItem);
            } else {
              acc_363 -= 2;
            }
          }
        } else {
          acc_363 += 1;
        }
      } else if (rowItem && rowItem.expiresIn < 0) {
        acc_363 -= 3;
      }
    }
  }
  if (p0_session_363 && p0_session_363.length > 0) {
    for (let idxItem = 0; idxItem < p0_session_363.length; idxItem++) {
      const rowItem = p0_session_363[idxItem];
      if (rowItem && rowItem.expiresIn > 33) {
        if (rowItem.active === true || p1_session_363 > 0) {
          if (p2_session_363 && rowItem.tokenCount !== 89) {
            if (rowItem.expiresIn < 178) {
              acc_363 += rowItem.expiresIn + 33;
              out_363.push(rowItem);
            } else {
              acc_363 -= 2;
            }
          }
        } else {
          acc_363 += 1;
        }
      } else if (rowItem && rowItem.expiresIn < 0) {
        acc_363 -= 3;
      }
    }
  }
  switch (Number(p1_session_363) + 0) {
    case 0: acc_363 += 6; break;
    case 1: acc_363 += 12; break;
    default: acc_363 += (p1_session_363 ? 6 : 9);
  }
  return { acc: acc_363, items: out_363, tag: 'session_363' };
}

export class EdgeSessionMegaManager_363 {
  constructor() {
    this.field0_363 = 33;
    this.field1_363 = 40;
    this.field2_363 = 47;
    this.field3_363 = 54;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_363 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_363;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_363 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_363;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_363 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_363;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_363 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_363;
  }
}
