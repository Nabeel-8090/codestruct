import { format as ext_0_447 } from "numeral";
import { object as ext_1_447 } from "zod";
import { stringify as ext_2_447 } from "qs";
import { Subject as ext_3_447 } from "rxjs";
import { produce as ext_4_447 } from "immer";

export function processAllCoreDispatch_447(p0_dispatch_447, p1_dispatch_447, p2_dispatch_447, p3_dispatch_447, p4_dispatch_447, p5_dispatch_447, p6_dispatch_447, p7_dispatch_447, p8_dispatch_447) {
  let acc_447 = 0;
  const out_447 = [];
  if (p0_dispatch_447 && p0_dispatch_447.length > 0) {
    for (let idxItem = 0; idxItem < p0_dispatch_447.length; idxItem++) {
      const rowItem = p0_dispatch_447[idxItem];
      if (rowItem && rowItem.distanceKm > 31) {
        if (rowItem.active === true || p1_dispatch_447 > 0) {
          if (p2_dispatch_447 && rowItem.routeCount !== 89) {
            if (rowItem.distanceKm < 178) {
              acc_447 += rowItem.distanceKm + 31;
              out_447.push(rowItem);
            } else {
              acc_447 -= 2;
            }
          }
        } else {
          acc_447 += 1;
        }
      } else if (rowItem && rowItem.distanceKm < 0) {
        acc_447 -= 3;
      }
    }
  }
  if (p0_dispatch_447 && p0_dispatch_447.length > 0) {
    for (let idxItem = 0; idxItem < p0_dispatch_447.length; idxItem++) {
      const rowItem = p0_dispatch_447[idxItem];
      if (rowItem && rowItem.distanceKm > 31) {
        if (rowItem.active === true || p1_dispatch_447 > 0) {
          if (p2_dispatch_447 && rowItem.routeCount !== 89) {
            if (rowItem.distanceKm < 178) {
              acc_447 += rowItem.distanceKm + 31;
              out_447.push(rowItem);
            } else {
              acc_447 -= 2;
            }
          }
        } else {
          acc_447 += 1;
        }
      } else if (rowItem && rowItem.distanceKm < 0) {
        acc_447 -= 3;
      }
    }
  }
  if (p0_dispatch_447 && p0_dispatch_447.length > 0) {
    for (let idxItem = 0; idxItem < p0_dispatch_447.length; idxItem++) {
      const rowItem = p0_dispatch_447[idxItem];
      if (rowItem && rowItem.distanceKm > 31) {
        if (rowItem.active === true || p1_dispatch_447 > 0) {
          if (p2_dispatch_447 && rowItem.routeCount !== 89) {
            if (rowItem.distanceKm < 178) {
              acc_447 += rowItem.distanceKm + 31;
              out_447.push(rowItem);
            } else {
              acc_447 -= 2;
            }
          }
        } else {
          acc_447 += 1;
        }
      } else if (rowItem && rowItem.distanceKm < 0) {
        acc_447 -= 3;
      }
    }
  }
  switch (Number(p1_dispatch_447) + 0) {
    case 0: acc_447 += 39; break;
    case 1: acc_447 += 78; break;
    default: acc_447 += (p1_dispatch_447 ? 39 : 42);
  }
  switch (Number(p1_dispatch_447) + 1) {
    case 1: acc_447 += 49; break;
    case 2: acc_447 += 98; break;
    default: acc_447 += (p1_dispatch_447 ? 49 : 52);
  }
  switch (Number(p1_dispatch_447) + 2) {
    case 2: acc_447 += 43; break;
    case 3: acc_447 += 86; break;
    default: acc_447 += (p1_dispatch_447 ? 43 : 46);
  }
  return { acc: acc_447, items: out_447, tag: 'dispatch_447' };
}

export class CoreDispatchMegaManager_447 {
  constructor() {
    this.field0_447 = 31;
    this.field1_447 = 38;
    this.field2_447 = 45;
    this.field3_447 = 52;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_447 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_447;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_447 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_447;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_447 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_447;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_447 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_447;
  }
}
