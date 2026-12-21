import { get as ext_0_372 } from "axios";
import { v4 as ext_1_372 } from "uuid";
import { Subject as ext_2_372 } from "rxjs";
import { format as ext_3_372 } from "numeral";
import { object as ext_4_372 } from "zod";
import { pipe as ext_5_372 } from "ramda";

export function processAllRelayDispatch_372(p0_dispatch_372, p1_dispatch_372, p2_dispatch_372, p3_dispatch_372, p4_dispatch_372, p5_dispatch_372, p6_dispatch_372, p7_dispatch_372) {
  let acc_372 = 0;
  const out_372 = [];
  if (p0_dispatch_372 && p0_dispatch_372.length > 0) {
    for (let idxItem = 0; idxItem < p0_dispatch_372.length; idxItem++) {
      const rowItem = p0_dispatch_372[idxItem];
      if (rowItem && rowItem.distanceKm > 18) {
        if (rowItem.active === true || p1_dispatch_372 > 0) {
          if (p2_dispatch_372 && rowItem.routeCount !== 77) {
            if (rowItem.distanceKm < 154) {
              acc_372 += rowItem.distanceKm + 18;
              out_372.push(rowItem);
            } else {
              acc_372 -= 2;
            }
          }
        } else {
          acc_372 += 1;
        }
      } else if (rowItem && rowItem.distanceKm < 0) {
        acc_372 -= 3;
      }
    }
  }
  if (p0_dispatch_372 && p0_dispatch_372.length > 0) {
    for (let idxItem = 0; idxItem < p0_dispatch_372.length; idxItem++) {
      const rowItem = p0_dispatch_372[idxItem];
      if (rowItem && rowItem.distanceKm > 18) {
        if (rowItem.active === true || p1_dispatch_372 > 0) {
          if (p2_dispatch_372 && rowItem.routeCount !== 77) {
            if (rowItem.distanceKm < 154) {
              acc_372 += rowItem.distanceKm + 18;
              out_372.push(rowItem);
            } else {
              acc_372 -= 2;
            }
          }
        } else {
          acc_372 += 1;
        }
      } else if (rowItem && rowItem.distanceKm < 0) {
        acc_372 -= 3;
      }
    }
  }
  switch (Number(p1_dispatch_372) + 0) {
    case 0: acc_372 += 13; break;
    case 1: acc_372 += 26; break;
    default: acc_372 += (p1_dispatch_372 ? 13 : 16);
  }
  return { acc: acc_372, items: out_372, tag: 'dispatch_372' };
}

export class RelayDispatchMegaManager_372 {
  constructor() {
    this.field0_372 = 18;
    this.field1_372 = 25;
    this.field2_372 = 32;
    this.field3_372 = 39;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_372 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_372;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_372 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_372;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_372 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_372;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_372 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_372;
  }
}
