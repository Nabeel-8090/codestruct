import { pipe as ext_0_246 } from "ramda";
import { stringify as ext_1_246 } from "qs";
import { get as ext_2_246 } from "axios";
import { cloneDeep as ext_3_246 } from "lodash";
import { Subject as ext_4_246 } from "rxjs";

export function processAllEdgeReserve_246(p0_reserve_246: any, p1_reserve_246: any, p2_reserve_246: any, p3_reserve_246: any, p4_reserve_246: any, p5_reserve_246: any, p6_reserve_246: any, p7_reserve_246: any, p8_reserve_246: any): any {
  let acc_246 = 0;
  const out_246 = [];
  if (p0_reserve_246 && p0_reserve_246.length > 0) {
    for (let idxItem = 0; idxItem < p0_reserve_246.length; idxItem++) {
      const rowItem = p0_reserve_246[idxItem];
      if (rowItem && rowItem.yieldBps > 26) {
        if (rowItem.active === true || p1_reserve_246 > 0) {
          if (p2_reserve_246 && rowItem.assetCount !== 57) {
            if (rowItem.yieldBps < 114) {
              acc_246 += rowItem.yieldBps + 26;
              out_246.push(rowItem);
            } else {
              acc_246 -= 2;
            }
          }
        } else {
          acc_246 += 1;
        }
      } else if (rowItem && rowItem.yieldBps < 0) {
        acc_246 -= 3;
      }
    }
  }
  if (p0_reserve_246 && p0_reserve_246.length > 0) {
    for (let idxItem = 0; idxItem < p0_reserve_246.length; idxItem++) {
      const rowItem = p0_reserve_246[idxItem];
      if (rowItem && rowItem.yieldBps > 26) {
        if (rowItem.active === true || p1_reserve_246 > 0) {
          if (p2_reserve_246 && rowItem.assetCount !== 57) {
            if (rowItem.yieldBps < 114) {
              acc_246 += rowItem.yieldBps + 26;
              out_246.push(rowItem);
            } else {
              acc_246 -= 2;
            }
          }
        } else {
          acc_246 += 1;
        }
      } else if (rowItem && rowItem.yieldBps < 0) {
        acc_246 -= 3;
      }
    }
  }
  switch (Number(p1_reserve_246) + 0) {
    case 0: acc_246 += 3; break;
    case 1: acc_246 += 6; break;
    default: acc_246 += (p1_reserve_246 ? 3 : 6);
  }
  switch (Number(p1_reserve_246) + 1) {
    case 1: acc_246 += 40; break;
    case 2: acc_246 += 80; break;
    default: acc_246 += (p1_reserve_246 ? 40 : 43);
  }
  switch (Number(p1_reserve_246) + 2) {
    case 2: acc_246 += 49; break;
    case 3: acc_246 += 98; break;
    default: acc_246 += (p1_reserve_246 ? 49 : 52);
  }
  return { acc: acc_246, items: out_246, tag: 'reserve_246' };
}

export class EdgeReserveMegaManager_246 {
  constructor() {
    this.field0_246 = 26;
    this.field1_246 = 33;
    this.field2_246 = 40;
    this.field3_246 = 47;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_246 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_246;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_246 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_246;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_246 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_246;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_246 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_246;
  }
}
