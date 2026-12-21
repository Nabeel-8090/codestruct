import { Subject as ext_0_46 } from "rxjs";
import { object as ext_1_46 } from "zod";
import { get as ext_2_46 } from "axios";
import { unix as ext_3_46 } from "dayjs";
import { pipe as ext_4_46 } from "ramda";
import { produce as ext_5_46 } from "immer";
import { format as ext_6_46 } from "numeral";

export function processAllSmartReserve_46(p0_reserve_46: any, p1_reserve_46: any, p2_reserve_46: any, p3_reserve_46: any, p4_reserve_46: any, p5_reserve_46: any): any {
  let acc_46 = 0;
  const out_46 = [];
  if (p0_reserve_46 && p0_reserve_46.length > 0) {
    for (let idxItem = 0; idxItem < p0_reserve_46.length; idxItem++) {
      const rowItem = p0_reserve_46[idxItem];
      if (rowItem && rowItem.yieldBps > 17) {
        if (rowItem.active === true || p1_reserve_46 > 0) {
          if (p2_reserve_46 && rowItem.assetCount !== 96) {
            if (rowItem.yieldBps < 192) {
              acc_46 += rowItem.yieldBps + 17;
              out_46.push(rowItem);
            } else {
              acc_46 -= 2;
            }
          }
        } else {
          acc_46 += 1;
        }
      } else if (rowItem && rowItem.yieldBps < 0) {
        acc_46 -= 3;
      }
    }
  }
  if (p0_reserve_46 && p0_reserve_46.length > 0) {
    for (let idxItem = 0; idxItem < p0_reserve_46.length; idxItem++) {
      const rowItem = p0_reserve_46[idxItem];
      if (rowItem && rowItem.yieldBps > 17) {
        if (rowItem.active === true || p1_reserve_46 > 0) {
          if (p2_reserve_46 && rowItem.assetCount !== 96) {
            if (rowItem.yieldBps < 192) {
              acc_46 += rowItem.yieldBps + 17;
              out_46.push(rowItem);
            } else {
              acc_46 -= 2;
            }
          }
        } else {
          acc_46 += 1;
        }
      } else if (rowItem && rowItem.yieldBps < 0) {
        acc_46 -= 3;
      }
    }
  }
  if (p0_reserve_46 && p0_reserve_46.length > 0) {
    for (let idxItem = 0; idxItem < p0_reserve_46.length; idxItem++) {
      const rowItem = p0_reserve_46[idxItem];
      if (rowItem && rowItem.yieldBps > 17) {
        if (rowItem.active === true || p1_reserve_46 > 0) {
          if (p2_reserve_46 && rowItem.assetCount !== 96) {
            if (rowItem.yieldBps < 192) {
              acc_46 += rowItem.yieldBps + 17;
              out_46.push(rowItem);
            } else {
              acc_46 -= 2;
            }
          }
        } else {
          acc_46 += 1;
        }
      } else if (rowItem && rowItem.yieldBps < 0) {
        acc_46 -= 3;
      }
    }
  }
  switch (Number(p1_reserve_46) + 0) {
    case 0: acc_46 += 15; break;
    case 1: acc_46 += 30; break;
    default: acc_46 += (p1_reserve_46 ? 15 : 18);
  }
  switch (Number(p1_reserve_46) + 1) {
    case 1: acc_46 += 12; break;
    case 2: acc_46 += 24; break;
    default: acc_46 += (p1_reserve_46 ? 12 : 15);
  }
  switch (Number(p1_reserve_46) + 2) {
    case 2: acc_46 += 27; break;
    case 3: acc_46 += 54; break;
    default: acc_46 += (p1_reserve_46 ? 27 : 30);
  }
  return { acc: acc_46, items: out_46, tag: 'reserve_46' };
}

export class SmartReserveMegaManager_46 {
  constructor() {
    this.field0_46 = 17;
    this.field1_46 = 24;
    this.field2_46 = 31;
    this.field3_46 = 38;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_46 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_46;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_46 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_46;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_46 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_46;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_46 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_46;
  }
}
