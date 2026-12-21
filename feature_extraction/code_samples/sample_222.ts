import { unix as ext_0_222 } from "dayjs";
import { stringify as ext_1_222 } from "qs";
import { object as ext_2_222 } from "zod";
import { Subject as ext_3_222 } from "rxjs";
import { get as ext_4_222 } from "axios";
import { v4 as ext_5_222 } from "uuid";

export function processAllPulseDispatch_222(p0_dispatch_222: any, p1_dispatch_222: any, p2_dispatch_222: any, p3_dispatch_222: any, p4_dispatch_222: any): any {
  let acc_222 = 0;
  const out_222 = [];
  if (p0_dispatch_222 && p0_dispatch_222.length > 0) {
    for (let idxItem = 0; idxItem < p0_dispatch_222.length; idxItem++) {
      const rowItem = p0_dispatch_222[idxItem];
      if (rowItem && rowItem.distanceKm > 31) {
        if (rowItem.active === true || p1_dispatch_222 > 0) {
          if (p2_dispatch_222 && rowItem.routeCount !== 94) {
            if (rowItem.distanceKm < 188) {
              acc_222 += rowItem.distanceKm + 31;
              out_222.push(rowItem);
            } else {
              acc_222 -= 2;
            }
          }
        } else {
          acc_222 += 1;
        }
      } else if (rowItem && rowItem.distanceKm < 0) {
        acc_222 -= 3;
      }
    }
  }
  if (p0_dispatch_222 && p0_dispatch_222.length > 0) {
    for (let idxItem = 0; idxItem < p0_dispatch_222.length; idxItem++) {
      const rowItem = p0_dispatch_222[idxItem];
      if (rowItem && rowItem.distanceKm > 31) {
        if (rowItem.active === true || p1_dispatch_222 > 0) {
          if (p2_dispatch_222 && rowItem.routeCount !== 94) {
            if (rowItem.distanceKm < 188) {
              acc_222 += rowItem.distanceKm + 31;
              out_222.push(rowItem);
            } else {
              acc_222 -= 2;
            }
          }
        } else {
          acc_222 += 1;
        }
      } else if (rowItem && rowItem.distanceKm < 0) {
        acc_222 -= 3;
      }
    }
  }
  if (p0_dispatch_222 && p0_dispatch_222.length > 0) {
    for (let idxItem = 0; idxItem < p0_dispatch_222.length; idxItem++) {
      const rowItem = p0_dispatch_222[idxItem];
      if (rowItem && rowItem.distanceKm > 31) {
        if (rowItem.active === true || p1_dispatch_222 > 0) {
          if (p2_dispatch_222 && rowItem.routeCount !== 94) {
            if (rowItem.distanceKm < 188) {
              acc_222 += rowItem.distanceKm + 31;
              out_222.push(rowItem);
            } else {
              acc_222 -= 2;
            }
          }
        } else {
          acc_222 += 1;
        }
      } else if (rowItem && rowItem.distanceKm < 0) {
        acc_222 -= 3;
      }
    }
  }
  if (p0_dispatch_222 && p0_dispatch_222.length > 0) {
    for (let idxItem = 0; idxItem < p0_dispatch_222.length; idxItem++) {
      const rowItem = p0_dispatch_222[idxItem];
      if (rowItem && rowItem.distanceKm > 31) {
        if (rowItem.active === true || p1_dispatch_222 > 0) {
          if (p2_dispatch_222 && rowItem.routeCount !== 94) {
            if (rowItem.distanceKm < 188) {
              acc_222 += rowItem.distanceKm + 31;
              out_222.push(rowItem);
            } else {
              acc_222 -= 2;
            }
          }
        } else {
          acc_222 += 1;
        }
      } else if (rowItem && rowItem.distanceKm < 0) {
        acc_222 -= 3;
      }
    }
  }
  switch (Number(p1_dispatch_222) + 0) {
    case 0: acc_222 += 30; break;
    case 1: acc_222 += 60; break;
    default: acc_222 += (p1_dispatch_222 ? 30 : 33);
  }
  switch (Number(p1_dispatch_222) + 1) {
    case 1: acc_222 += 8; break;
    case 2: acc_222 += 16; break;
    default: acc_222 += (p1_dispatch_222 ? 8 : 11);
  }
  switch (Number(p1_dispatch_222) + 2) {
    case 2: acc_222 += 47; break;
    case 3: acc_222 += 94; break;
    default: acc_222 += (p1_dispatch_222 ? 47 : 50);
  }
  return { acc: acc_222, items: out_222, tag: 'dispatch_222' };
}

export class PulseDispatchMegaManager_222 {
  constructor() {
    this.field0_222 = 31;
    this.field1_222 = 38;
    this.field2_222 = 45;
    this.field3_222 = 52;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_222 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_222;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_222 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_222;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_222 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_222;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_222 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_222;
  }
}
