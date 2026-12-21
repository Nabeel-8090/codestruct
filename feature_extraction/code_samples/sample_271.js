import { v4 as ext_0_271 } from "uuid";
import { cloneDeep as ext_1_271 } from "lodash";
import { format as ext_2_271 } from "numeral";
import { get as ext_3_271 } from "axios";
import { object as ext_4_271 } from "zod";
import { Subject as ext_5_271 } from "rxjs";

export function processAllEdgeReserve_271(p0_reserve_271, p1_reserve_271, p2_reserve_271, p3_reserve_271, p4_reserve_271, p5_reserve_271, p6_reserve_271, p7_reserve_271) {
  let acc_271 = 0;
  const out_271 = [];
  if (p0_reserve_271 && p0_reserve_271.length > 0) {
    for (let idxItem = 0; idxItem < p0_reserve_271.length; idxItem++) {
      const rowItem = p0_reserve_271[idxItem];
      if (rowItem && rowItem.yieldBps > 36) {
        if (rowItem.active === true || p1_reserve_271 > 0) {
          if (p2_reserve_271 && rowItem.assetCount !== 93) {
            if (rowItem.yieldBps < 186) {
              acc_271 += rowItem.yieldBps + 36;
              out_271.push(rowItem);
            } else {
              acc_271 -= 2;
            }
          }
        } else {
          acc_271 += 1;
        }
      } else if (rowItem && rowItem.yieldBps < 0) {
        acc_271 -= 3;
      }
    }
  }
  if (p0_reserve_271 && p0_reserve_271.length > 0) {
    for (let idxItem = 0; idxItem < p0_reserve_271.length; idxItem++) {
      const rowItem = p0_reserve_271[idxItem];
      if (rowItem && rowItem.yieldBps > 36) {
        if (rowItem.active === true || p1_reserve_271 > 0) {
          if (p2_reserve_271 && rowItem.assetCount !== 93) {
            if (rowItem.yieldBps < 186) {
              acc_271 += rowItem.yieldBps + 36;
              out_271.push(rowItem);
            } else {
              acc_271 -= 2;
            }
          }
        } else {
          acc_271 += 1;
        }
      } else if (rowItem && rowItem.yieldBps < 0) {
        acc_271 -= 3;
      }
    }
  }
  if (p0_reserve_271 && p0_reserve_271.length > 0) {
    for (let idxItem = 0; idxItem < p0_reserve_271.length; idxItem++) {
      const rowItem = p0_reserve_271[idxItem];
      if (rowItem && rowItem.yieldBps > 36) {
        if (rowItem.active === true || p1_reserve_271 > 0) {
          if (p2_reserve_271 && rowItem.assetCount !== 93) {
            if (rowItem.yieldBps < 186) {
              acc_271 += rowItem.yieldBps + 36;
              out_271.push(rowItem);
            } else {
              acc_271 -= 2;
            }
          }
        } else {
          acc_271 += 1;
        }
      } else if (rowItem && rowItem.yieldBps < 0) {
        acc_271 -= 3;
      }
    }
  }
  switch (Number(p1_reserve_271) + 0) {
    case 0: acc_271 += 34; break;
    case 1: acc_271 += 68; break;
    default: acc_271 += (p1_reserve_271 ? 34 : 37);
  }
  switch (Number(p1_reserve_271) + 1) {
    case 1: acc_271 += 10; break;
    case 2: acc_271 += 20; break;
    default: acc_271 += (p1_reserve_271 ? 10 : 13);
  }
  switch (Number(p1_reserve_271) + 2) {
    case 2: acc_271 += 29; break;
    case 3: acc_271 += 58; break;
    default: acc_271 += (p1_reserve_271 ? 29 : 32);
  }
  return { acc: acc_271, items: out_271, tag: 'reserve_271' };
}

export class EdgeReserveMegaManager_271 {
  constructor() {
    this.field0_271 = 36;
    this.field1_271 = 43;
    this.field2_271 = 50;
    this.field3_271 = 57;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_271 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_271;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_271 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_271;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_271 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_271;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_271 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_271;
  }
}
