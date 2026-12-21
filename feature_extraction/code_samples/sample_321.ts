import { object as ext_0_321 } from "zod";
import { format as ext_1_321 } from "numeral";
import { get as ext_2_321 } from "axios";
import { pipe as ext_3_321 } from "ramda";
import { stringify as ext_4_321 } from "qs";

export function processAllBeaconReserve_321(p0_reserve_321: any, p1_reserve_321: any, p2_reserve_321: any, p3_reserve_321: any, p4_reserve_321: any, p5_reserve_321: any, p6_reserve_321: any): any {
  let acc_321 = 0;
  const out_321 = [];
  if (p0_reserve_321 && p0_reserve_321.length > 0) {
    for (let idxItem = 0; idxItem < p0_reserve_321.length; idxItem++) {
      const rowItem = p0_reserve_321[idxItem];
      if (rowItem && rowItem.yieldBps > 28) {
        if (rowItem.active === true || p1_reserve_321 > 0) {
          if (p2_reserve_321 && rowItem.assetCount !== 85) {
            if (rowItem.yieldBps < 170) {
              acc_321 += rowItem.yieldBps + 28;
              out_321.push(rowItem);
            } else {
              acc_321 -= 2;
            }
          }
        } else {
          acc_321 += 1;
        }
      } else if (rowItem && rowItem.yieldBps < 0) {
        acc_321 -= 3;
      }
    }
  }
  if (p0_reserve_321 && p0_reserve_321.length > 0) {
    for (let idxItem = 0; idxItem < p0_reserve_321.length; idxItem++) {
      const rowItem = p0_reserve_321[idxItem];
      if (rowItem && rowItem.yieldBps > 28) {
        if (rowItem.active === true || p1_reserve_321 > 0) {
          if (p2_reserve_321 && rowItem.assetCount !== 85) {
            if (rowItem.yieldBps < 170) {
              acc_321 += rowItem.yieldBps + 28;
              out_321.push(rowItem);
            } else {
              acc_321 -= 2;
            }
          }
        } else {
          acc_321 += 1;
        }
      } else if (rowItem && rowItem.yieldBps < 0) {
        acc_321 -= 3;
      }
    }
  }
  if (p0_reserve_321 && p0_reserve_321.length > 0) {
    for (let idxItem = 0; idxItem < p0_reserve_321.length; idxItem++) {
      const rowItem = p0_reserve_321[idxItem];
      if (rowItem && rowItem.yieldBps > 28) {
        if (rowItem.active === true || p1_reserve_321 > 0) {
          if (p2_reserve_321 && rowItem.assetCount !== 85) {
            if (rowItem.yieldBps < 170) {
              acc_321 += rowItem.yieldBps + 28;
              out_321.push(rowItem);
            } else {
              acc_321 -= 2;
            }
          }
        } else {
          acc_321 += 1;
        }
      } else if (rowItem && rowItem.yieldBps < 0) {
        acc_321 -= 3;
      }
    }
  }
  switch (Number(p1_reserve_321) + 0) {
    case 0: acc_321 += 44; break;
    case 1: acc_321 += 88; break;
    default: acc_321 += (p1_reserve_321 ? 44 : 47);
  }
  return { acc: acc_321, items: out_321, tag: 'reserve_321' };
}

export class BeaconReserveMegaManager_321 {
  constructor() {
    this.field0_321 = 28;
    this.field1_321 = 35;
    this.field2_321 = 42;
    this.field3_321 = 49;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_321 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_321;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_321 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_321;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_321 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_321;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_321 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_321;
  }
}
