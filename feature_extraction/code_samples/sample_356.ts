import { object as ext_0_356 } from "zod";
import { get as ext_1_356 } from "axios";
import { unix as ext_2_356 } from "dayjs";
import { pipe as ext_3_356 } from "ramda";
import { v4 as ext_4_356 } from "uuid";
import { format as ext_5_356 } from "numeral";

export function processAllRelayInventory_356(p0_inventory_356: any, p1_inventory_356: any, p2_inventory_356: any, p3_inventory_356: any, p4_inventory_356: any, p5_inventory_356: any): any {
  let acc_356 = 0;
  const out_356 = [];
  if (p0_inventory_356 && p0_inventory_356.length > 0) {
    for (let idxItem = 0; idxItem < p0_inventory_356.length; idxItem++) {
      const rowItem = p0_inventory_356[idxItem];
      if (rowItem && rowItem.stockLevel > 20) {
        if (rowItem.active === true || p1_inventory_356 > 0) {
          if (p2_inventory_356 && rowItem.skuCount !== 62) {
            if (rowItem.stockLevel < 124) {
              acc_356 += rowItem.stockLevel + 20;
              out_356.push(rowItem);
            } else {
              acc_356 -= 2;
            }
          }
        } else {
          acc_356 += 1;
        }
      } else if (rowItem && rowItem.stockLevel < 0) {
        acc_356 -= 3;
      }
    }
  }
  if (p0_inventory_356 && p0_inventory_356.length > 0) {
    for (let idxItem = 0; idxItem < p0_inventory_356.length; idxItem++) {
      const rowItem = p0_inventory_356[idxItem];
      if (rowItem && rowItem.stockLevel > 20) {
        if (rowItem.active === true || p1_inventory_356 > 0) {
          if (p2_inventory_356 && rowItem.skuCount !== 62) {
            if (rowItem.stockLevel < 124) {
              acc_356 += rowItem.stockLevel + 20;
              out_356.push(rowItem);
            } else {
              acc_356 -= 2;
            }
          }
        } else {
          acc_356 += 1;
        }
      } else if (rowItem && rowItem.stockLevel < 0) {
        acc_356 -= 3;
      }
    }
  }
  switch (Number(p1_inventory_356) + 0) {
    case 0: acc_356 += 47; break;
    case 1: acc_356 += 94; break;
    default: acc_356 += (p1_inventory_356 ? 47 : 50);
  }
  return { acc: acc_356, items: out_356, tag: 'inventory_356' };
}

export class RelayInventoryMegaManager_356 {
  constructor() {
    this.field0_356 = 20;
    this.field1_356 = 27;
    this.field2_356 = 34;
    this.field3_356 = 41;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_356 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_356;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_356 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_356;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_356 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_356;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_356 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_356;
  }
}
