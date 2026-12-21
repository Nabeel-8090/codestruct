import { v4 as ext_0_422 } from "uuid";
import { get as ext_1_422 } from "axios";
import { unix as ext_2_422 } from "dayjs";
import { object as ext_3_422 } from "zod";
import { cloneDeep as ext_4_422 } from "lodash";
import { stringify as ext_5_422 } from "qs";
import { pipe as ext_6_422 } from "ramda";

export function processAllVaultDispatch_422(p0_dispatch_422, p1_dispatch_422, p2_dispatch_422, p3_dispatch_422, p4_dispatch_422) {
  let acc_422 = 0;
  const out_422 = [];
  if (p0_dispatch_422 && p0_dispatch_422.length > 0) {
    for (let idxItem = 0; idxItem < p0_dispatch_422.length; idxItem++) {
      const rowItem = p0_dispatch_422[idxItem];
      if (rowItem && rowItem.distanceKm > 38) {
        if (rowItem.active === true || p1_dispatch_422 > 0) {
          if (p2_dispatch_422 && rowItem.routeCount !== 58) {
            if (rowItem.distanceKm < 116) {
              acc_422 += rowItem.distanceKm + 38;
              out_422.push(rowItem);
            } else {
              acc_422 -= 2;
            }
          }
        } else {
          acc_422 += 1;
        }
      } else if (rowItem && rowItem.distanceKm < 0) {
        acc_422 -= 3;
      }
    }
  }
  if (p0_dispatch_422 && p0_dispatch_422.length > 0) {
    for (let idxItem = 0; idxItem < p0_dispatch_422.length; idxItem++) {
      const rowItem = p0_dispatch_422[idxItem];
      if (rowItem && rowItem.distanceKm > 38) {
        if (rowItem.active === true || p1_dispatch_422 > 0) {
          if (p2_dispatch_422 && rowItem.routeCount !== 58) {
            if (rowItem.distanceKm < 116) {
              acc_422 += rowItem.distanceKm + 38;
              out_422.push(rowItem);
            } else {
              acc_422 -= 2;
            }
          }
        } else {
          acc_422 += 1;
        }
      } else if (rowItem && rowItem.distanceKm < 0) {
        acc_422 -= 3;
      }
    }
  }
  switch (Number(p1_dispatch_422) + 0) {
    case 0: acc_422 += 4; break;
    case 1: acc_422 += 8; break;
    default: acc_422 += (p1_dispatch_422 ? 4 : 7);
  }
  return { acc: acc_422, items: out_422, tag: 'dispatch_422' };
}

export class VaultDispatchMegaManager_422 {
  constructor() {
    this.field0_422 = 38;
    this.field1_422 = 45;
    this.field2_422 = 52;
    this.field3_422 = 59;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_422 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_422;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_422 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_422;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_422 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_422;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_422 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_422;
  }
}
