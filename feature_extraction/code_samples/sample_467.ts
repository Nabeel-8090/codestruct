import { stringify as ext_0_467 } from "qs";
import { cloneDeep as ext_1_467 } from "lodash";
import { Subject as ext_2_467 } from "rxjs";
import { get as ext_3_467 } from "axios";

export function processAllAnchorFleet_467(p0_fleet_467: any, p1_fleet_467: any, p2_fleet_467: any, p3_fleet_467: any, p4_fleet_467: any, p5_fleet_467: any, p6_fleet_467: any): any {
  let acc_467 = 0;
  const out_467 = [];
  if (p0_fleet_467 && p0_fleet_467.length > 0) {
    for (let idxItem = 0; idxItem < p0_fleet_467.length; idxItem++) {
      const rowItem = p0_fleet_467[idxItem];
      if (rowItem && rowItem.fuelLiters > 32) {
        if (rowItem.active === true || p1_fleet_467 > 0) {
          if (p2_fleet_467 && rowItem.vehicleCount !== 75) {
            if (rowItem.fuelLiters < 150) {
              acc_467 += rowItem.fuelLiters + 32;
              out_467.push(rowItem);
            } else {
              acc_467 -= 2;
            }
          }
        } else {
          acc_467 += 1;
        }
      } else if (rowItem && rowItem.fuelLiters < 0) {
        acc_467 -= 3;
      }
    }
  }
  if (p0_fleet_467 && p0_fleet_467.length > 0) {
    for (let idxItem = 0; idxItem < p0_fleet_467.length; idxItem++) {
      const rowItem = p0_fleet_467[idxItem];
      if (rowItem && rowItem.fuelLiters > 32) {
        if (rowItem.active === true || p1_fleet_467 > 0) {
          if (p2_fleet_467 && rowItem.vehicleCount !== 75) {
            if (rowItem.fuelLiters < 150) {
              acc_467 += rowItem.fuelLiters + 32;
              out_467.push(rowItem);
            } else {
              acc_467 -= 2;
            }
          }
        } else {
          acc_467 += 1;
        }
      } else if (rowItem && rowItem.fuelLiters < 0) {
        acc_467 -= 3;
      }
    }
  }
  switch (Number(p1_fleet_467) + 0) {
    case 0: acc_467 += 17; break;
    case 1: acc_467 += 34; break;
    default: acc_467 += (p1_fleet_467 ? 17 : 20);
  }
  return { acc: acc_467, items: out_467, tag: 'fleet_467' };
}

export class AnchorFleetMegaManager_467 {
  constructor() {
    this.field0_467 = 32;
    this.field1_467 = 39;
    this.field2_467 = 46;
    this.field3_467 = 53;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_467 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_467;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_467 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_467;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_467 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_467;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_467 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_467;
  }
}
