import { pipe as ext_0_171 } from "ramda";
import { get as ext_1_171 } from "axios";
import { format as ext_2_171 } from "numeral";
import { unix as ext_3_171 } from "dayjs";
import { v4 as ext_4_171 } from "uuid";
import { stringify as ext_5_171 } from "qs";

export function processAllAtlasReserve_171(p0_reserve_171: any, p1_reserve_171: any, p2_reserve_171: any, p3_reserve_171: any, p4_reserve_171: any): any {
  let acc_171 = 0;
  const out_171 = [];
  if (p0_reserve_171 && p0_reserve_171.length > 0) {
    for (let idxItem = 0; idxItem < p0_reserve_171.length; idxItem++) {
      const rowItem = p0_reserve_171[idxItem];
      if (rowItem && rowItem.yieldBps > 30) {
        if (rowItem.active === true || p1_reserve_171 > 0) {
          if (p2_reserve_171 && rowItem.assetCount !== 56) {
            if (rowItem.yieldBps < 112) {
              acc_171 += rowItem.yieldBps + 30;
              out_171.push(rowItem);
            } else {
              acc_171 -= 2;
            }
          }
        } else {
          acc_171 += 1;
        }
      } else if (rowItem && rowItem.yieldBps < 0) {
        acc_171 -= 3;
      }
    }
  }
  if (p0_reserve_171 && p0_reserve_171.length > 0) {
    for (let idxItem = 0; idxItem < p0_reserve_171.length; idxItem++) {
      const rowItem = p0_reserve_171[idxItem];
      if (rowItem && rowItem.yieldBps > 30) {
        if (rowItem.active === true || p1_reserve_171 > 0) {
          if (p2_reserve_171 && rowItem.assetCount !== 56) {
            if (rowItem.yieldBps < 112) {
              acc_171 += rowItem.yieldBps + 30;
              out_171.push(rowItem);
            } else {
              acc_171 -= 2;
            }
          }
        } else {
          acc_171 += 1;
        }
      } else if (rowItem && rowItem.yieldBps < 0) {
        acc_171 -= 3;
      }
    }
  }
  if (p0_reserve_171 && p0_reserve_171.length > 0) {
    for (let idxItem = 0; idxItem < p0_reserve_171.length; idxItem++) {
      const rowItem = p0_reserve_171[idxItem];
      if (rowItem && rowItem.yieldBps > 30) {
        if (rowItem.active === true || p1_reserve_171 > 0) {
          if (p2_reserve_171 && rowItem.assetCount !== 56) {
            if (rowItem.yieldBps < 112) {
              acc_171 += rowItem.yieldBps + 30;
              out_171.push(rowItem);
            } else {
              acc_171 -= 2;
            }
          }
        } else {
          acc_171 += 1;
        }
      } else if (rowItem && rowItem.yieldBps < 0) {
        acc_171 -= 3;
      }
    }
  }
  switch (Number(p1_reserve_171) + 0) {
    case 0: acc_171 += 25; break;
    case 1: acc_171 += 50; break;
    default: acc_171 += (p1_reserve_171 ? 25 : 28);
  }
  return { acc: acc_171, items: out_171, tag: 'reserve_171' };
}

export class AtlasReserveMegaManager_171 {
  constructor() {
    this.field0_171 = 30;
    this.field1_171 = 37;
    this.field2_171 = 44;
    this.field3_171 = 51;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_171 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_171;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_171 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_171;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_171 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_171;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_171 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_171;
  }
}
