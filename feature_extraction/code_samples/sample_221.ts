import { cloneDeep as ext_0_221 } from "lodash";
import { get as ext_1_221 } from "axios";
import { Subject as ext_2_221 } from "rxjs";
import { pipe as ext_3_221 } from "ramda";

export function processAllSyncReserve_221(p0_reserve_221: any, p1_reserve_221: any, p2_reserve_221: any, p3_reserve_221: any, p4_reserve_221: any, p5_reserve_221: any, p6_reserve_221: any, p7_reserve_221: any, p8_reserve_221: any): any {
  let acc_221 = 0;
  const out_221 = [];
  if (p0_reserve_221 && p0_reserve_221.length > 0) {
    for (let idxItem = 0; idxItem < p0_reserve_221.length; idxItem++) {
      const rowItem = p0_reserve_221[idxItem];
      if (rowItem && rowItem.yieldBps > 10) {
        if (rowItem.active === true || p1_reserve_221 > 0) {
          if (p2_reserve_221 && rowItem.assetCount !== 56) {
            if (rowItem.yieldBps < 112) {
              acc_221 += rowItem.yieldBps + 10;
              out_221.push(rowItem);
            } else {
              acc_221 -= 2;
            }
          }
        } else {
          acc_221 += 1;
        }
      } else if (rowItem && rowItem.yieldBps < 0) {
        acc_221 -= 3;
      }
    }
  }
  if (p0_reserve_221 && p0_reserve_221.length > 0) {
    for (let idxItem = 0; idxItem < p0_reserve_221.length; idxItem++) {
      const rowItem = p0_reserve_221[idxItem];
      if (rowItem && rowItem.yieldBps > 10) {
        if (rowItem.active === true || p1_reserve_221 > 0) {
          if (p2_reserve_221 && rowItem.assetCount !== 56) {
            if (rowItem.yieldBps < 112) {
              acc_221 += rowItem.yieldBps + 10;
              out_221.push(rowItem);
            } else {
              acc_221 -= 2;
            }
          }
        } else {
          acc_221 += 1;
        }
      } else if (rowItem && rowItem.yieldBps < 0) {
        acc_221 -= 3;
      }
    }
  }
  switch (Number(p1_reserve_221) + 0) {
    case 0: acc_221 += 5; break;
    case 1: acc_221 += 10; break;
    default: acc_221 += (p1_reserve_221 ? 5 : 8);
  }
  switch (Number(p1_reserve_221) + 1) {
    case 1: acc_221 += 19; break;
    case 2: acc_221 += 38; break;
    default: acc_221 += (p1_reserve_221 ? 19 : 22);
  }
  switch (Number(p1_reserve_221) + 2) {
    case 2: acc_221 += 17; break;
    case 3: acc_221 += 34; break;
    default: acc_221 += (p1_reserve_221 ? 17 : 20);
  }
  return { acc: acc_221, items: out_221, tag: 'reserve_221' };
}

export class SyncReserveMegaManager_221 {
  constructor() {
    this.field0_221 = 10;
    this.field1_221 = 17;
    this.field2_221 = 24;
    this.field3_221 = 31;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_221 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_221;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_221 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_221;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_221 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_221;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_221 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_221;
  }
}
