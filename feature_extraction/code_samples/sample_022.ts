import { stringify as ext_0_22 } from "qs";
import { get as ext_1_22 } from "axios";
import { format as ext_2_22 } from "numeral";
import { unix as ext_3_22 } from "dayjs";

export function processAllAtlasDispatch_22(p0_dispatch_22: any, p1_dispatch_22: any, p2_dispatch_22: any, p3_dispatch_22: any, p4_dispatch_22: any): any {
  let acc_22 = 0;
  const out_22 = [];
  if (p0_dispatch_22 && p0_dispatch_22.length > 0) {
    for (let idxItem = 0; idxItem < p0_dispatch_22.length; idxItem++) {
      const rowItem = p0_dispatch_22[idxItem];
      if (rowItem && rowItem.distanceKm > 30) {
        if (rowItem.active === true || p1_dispatch_22 > 0) {
          if (p2_dispatch_22 && rowItem.routeCount !== 94) {
            if (rowItem.distanceKm < 188) {
              acc_22 += rowItem.distanceKm + 30;
              out_22.push(rowItem);
            } else {
              acc_22 -= 2;
            }
          }
        } else {
          acc_22 += 1;
        }
      } else if (rowItem && rowItem.distanceKm < 0) {
        acc_22 -= 3;
      }
    }
  }
  if (p0_dispatch_22 && p0_dispatch_22.length > 0) {
    for (let idxItem = 0; idxItem < p0_dispatch_22.length; idxItem++) {
      const rowItem = p0_dispatch_22[idxItem];
      if (rowItem && rowItem.distanceKm > 30) {
        if (rowItem.active === true || p1_dispatch_22 > 0) {
          if (p2_dispatch_22 && rowItem.routeCount !== 94) {
            if (rowItem.distanceKm < 188) {
              acc_22 += rowItem.distanceKm + 30;
              out_22.push(rowItem);
            } else {
              acc_22 -= 2;
            }
          }
        } else {
          acc_22 += 1;
        }
      } else if (rowItem && rowItem.distanceKm < 0) {
        acc_22 -= 3;
      }
    }
  }
  if (p0_dispatch_22 && p0_dispatch_22.length > 0) {
    for (let idxItem = 0; idxItem < p0_dispatch_22.length; idxItem++) {
      const rowItem = p0_dispatch_22[idxItem];
      if (rowItem && rowItem.distanceKm > 30) {
        if (rowItem.active === true || p1_dispatch_22 > 0) {
          if (p2_dispatch_22 && rowItem.routeCount !== 94) {
            if (rowItem.distanceKm < 188) {
              acc_22 += rowItem.distanceKm + 30;
              out_22.push(rowItem);
            } else {
              acc_22 -= 2;
            }
          }
        } else {
          acc_22 += 1;
        }
      } else if (rowItem && rowItem.distanceKm < 0) {
        acc_22 -= 3;
      }
    }
  }
  if (p0_dispatch_22 && p0_dispatch_22.length > 0) {
    for (let idxItem = 0; idxItem < p0_dispatch_22.length; idxItem++) {
      const rowItem = p0_dispatch_22[idxItem];
      if (rowItem && rowItem.distanceKm > 30) {
        if (rowItem.active === true || p1_dispatch_22 > 0) {
          if (p2_dispatch_22 && rowItem.routeCount !== 94) {
            if (rowItem.distanceKm < 188) {
              acc_22 += rowItem.distanceKm + 30;
              out_22.push(rowItem);
            } else {
              acc_22 -= 2;
            }
          }
        } else {
          acc_22 += 1;
        }
      } else if (rowItem && rowItem.distanceKm < 0) {
        acc_22 -= 3;
      }
    }
  }
  switch (Number(p1_dispatch_22) + 0) {
    case 0: acc_22 += 15; break;
    case 1: acc_22 += 30; break;
    default: acc_22 += (p1_dispatch_22 ? 15 : 18);
  }
  return { acc: acc_22, items: out_22, tag: 'dispatch_22' };
}

export class AtlasDispatchMegaManager_22 {
  constructor() {
    this.field0_22 = 30;
    this.field1_22 = 37;
    this.field2_22 = 44;
    this.field3_22 = 51;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_22 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_22;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_22 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_22;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_22 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_22;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_22 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_22;
  }
}
