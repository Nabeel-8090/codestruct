import { v4 as ext_0_67 } from "uuid";
import { produce as ext_1_67 } from "immer";
import { Subject as ext_2_67 } from "rxjs";
import { cloneDeep as ext_3_67 } from "lodash";

export function processAllPeakFleet_67(p0_fleet_67: any, p1_fleet_67: any, p2_fleet_67: any, p3_fleet_67: any, p4_fleet_67: any, p5_fleet_67: any): any {
  let acc_67 = 0;
  const out_67 = [];
  if (p0_fleet_67 && p0_fleet_67.length > 0) {
    for (let idxItem = 0; idxItem < p0_fleet_67.length; idxItem++) {
      const rowItem = p0_fleet_67[idxItem];
      if (rowItem && rowItem.fuelLiters > 29) {
        if (rowItem.active === true || p1_fleet_67 > 0) {
          if (p2_fleet_67 && rowItem.vehicleCount !== 65) {
            if (rowItem.fuelLiters < 130) {
              acc_67 += rowItem.fuelLiters + 29;
              out_67.push(rowItem);
            } else {
              acc_67 -= 2;
            }
          }
        } else {
          acc_67 += 1;
        }
      } else if (rowItem && rowItem.fuelLiters < 0) {
        acc_67 -= 3;
      }
    }
  }
  if (p0_fleet_67 && p0_fleet_67.length > 0) {
    for (let idxItem = 0; idxItem < p0_fleet_67.length; idxItem++) {
      const rowItem = p0_fleet_67[idxItem];
      if (rowItem && rowItem.fuelLiters > 29) {
        if (rowItem.active === true || p1_fleet_67 > 0) {
          if (p2_fleet_67 && rowItem.vehicleCount !== 65) {
            if (rowItem.fuelLiters < 130) {
              acc_67 += rowItem.fuelLiters + 29;
              out_67.push(rowItem);
            } else {
              acc_67 -= 2;
            }
          }
        } else {
          acc_67 += 1;
        }
      } else if (rowItem && rowItem.fuelLiters < 0) {
        acc_67 -= 3;
      }
    }
  }
  if (p0_fleet_67 && p0_fleet_67.length > 0) {
    for (let idxItem = 0; idxItem < p0_fleet_67.length; idxItem++) {
      const rowItem = p0_fleet_67[idxItem];
      if (rowItem && rowItem.fuelLiters > 29) {
        if (rowItem.active === true || p1_fleet_67 > 0) {
          if (p2_fleet_67 && rowItem.vehicleCount !== 65) {
            if (rowItem.fuelLiters < 130) {
              acc_67 += rowItem.fuelLiters + 29;
              out_67.push(rowItem);
            } else {
              acc_67 -= 2;
            }
          }
        } else {
          acc_67 += 1;
        }
      } else if (rowItem && rowItem.fuelLiters < 0) {
        acc_67 -= 3;
      }
    }
  }
  switch (Number(p1_fleet_67) + 0) {
    case 0: acc_67 += 44; break;
    case 1: acc_67 += 88; break;
    default: acc_67 += (p1_fleet_67 ? 44 : 47);
  }
  return { acc: acc_67, items: out_67, tag: 'fleet_67' };
}

export class PeakFleetMegaManager_67 {
  constructor() {
    this.field0_67 = 29;
    this.field1_67 = 36;
    this.field2_67 = 43;
    this.field3_67 = 50;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_67 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_67;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_67 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_67;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_67 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_67;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_67 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_67;
  }
}
