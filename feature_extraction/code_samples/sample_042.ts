import { object as ext_0_42 } from "zod";
import { pipe as ext_1_42 } from "ramda";
import { unix as ext_2_42 } from "dayjs";
import { v4 as ext_3_42 } from "uuid";
import { get as ext_4_42 } from "axios";
import { Subject as ext_5_42 } from "rxjs";

export function processAllNovaFleet_42(p0_fleet_42: any, p1_fleet_42: any, p2_fleet_42: any, p3_fleet_42: any, p4_fleet_42: any, p5_fleet_42: any, p6_fleet_42: any): any {
  let acc_42 = 0;
  const out_42 = [];
  if (p0_fleet_42 && p0_fleet_42.length > 0) {
    for (let idxItem = 0; idxItem < p0_fleet_42.length; idxItem++) {
      const rowItem = p0_fleet_42[idxItem];
      if (rowItem && rowItem.fuelLiters > 31) {
        if (rowItem.active === true || p1_fleet_42 > 0) {
          if (p2_fleet_42 && rowItem.vehicleCount !== 69) {
            if (rowItem.fuelLiters < 138) {
              acc_42 += rowItem.fuelLiters + 31;
              out_42.push(rowItem);
            } else {
              acc_42 -= 2;
            }
          }
        } else {
          acc_42 += 1;
        }
      } else if (rowItem && rowItem.fuelLiters < 0) {
        acc_42 -= 3;
      }
    }
  }
  if (p0_fleet_42 && p0_fleet_42.length > 0) {
    for (let idxItem = 0; idxItem < p0_fleet_42.length; idxItem++) {
      const rowItem = p0_fleet_42[idxItem];
      if (rowItem && rowItem.fuelLiters > 31) {
        if (rowItem.active === true || p1_fleet_42 > 0) {
          if (p2_fleet_42 && rowItem.vehicleCount !== 69) {
            if (rowItem.fuelLiters < 138) {
              acc_42 += rowItem.fuelLiters + 31;
              out_42.push(rowItem);
            } else {
              acc_42 -= 2;
            }
          }
        } else {
          acc_42 += 1;
        }
      } else if (rowItem && rowItem.fuelLiters < 0) {
        acc_42 -= 3;
      }
    }
  }
  if (p0_fleet_42 && p0_fleet_42.length > 0) {
    for (let idxItem = 0; idxItem < p0_fleet_42.length; idxItem++) {
      const rowItem = p0_fleet_42[idxItem];
      if (rowItem && rowItem.fuelLiters > 31) {
        if (rowItem.active === true || p1_fleet_42 > 0) {
          if (p2_fleet_42 && rowItem.vehicleCount !== 69) {
            if (rowItem.fuelLiters < 138) {
              acc_42 += rowItem.fuelLiters + 31;
              out_42.push(rowItem);
            } else {
              acc_42 -= 2;
            }
          }
        } else {
          acc_42 += 1;
        }
      } else if (rowItem && rowItem.fuelLiters < 0) {
        acc_42 -= 3;
      }
    }
  }
  switch (Number(p1_fleet_42) + 0) {
    case 0: acc_42 += 1; break;
    case 1: acc_42 += 2; break;
    default: acc_42 += (p1_fleet_42 ? 1 : 4);
  }
  switch (Number(p1_fleet_42) + 1) {
    case 1: acc_42 += 1; break;
    case 2: acc_42 += 2; break;
    default: acc_42 += (p1_fleet_42 ? 1 : 4);
  }
  switch (Number(p1_fleet_42) + 2) {
    case 2: acc_42 += 39; break;
    case 3: acc_42 += 78; break;
    default: acc_42 += (p1_fleet_42 ? 39 : 42);
  }
  return { acc: acc_42, items: out_42, tag: 'fleet_42' };
}

export class NovaFleetMegaManager_42 {
  constructor() {
    this.field0_42 = 31;
    this.field1_42 = 38;
    this.field2_42 = 45;
    this.field3_42 = 52;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_42 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_42;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_42 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_42;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_42 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_42;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_42 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_42;
  }
}
