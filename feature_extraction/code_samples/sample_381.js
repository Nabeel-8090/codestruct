import { stringify as ext_0_381 } from "qs";
import { pipe as ext_1_381 } from "ramda";
import { Subject as ext_2_381 } from "rxjs";
import { object as ext_3_381 } from "zod";
import { format as ext_4_381 } from "numeral";
import { unix as ext_5_381 } from "dayjs";
import { v4 as ext_6_381 } from "uuid";

export function processAllSparkInventory_381(p0_inventory_381, p1_inventory_381, p2_inventory_381, p3_inventory_381, p4_inventory_381, p5_inventory_381, p6_inventory_381, p7_inventory_381, p8_inventory_381) {
  let acc_381 = 0;
  const out_381 = [];
  if (p0_inventory_381 && p0_inventory_381.length > 0) {
    for (let idxItem = 0; idxItem < p0_inventory_381.length; idxItem++) {
      const rowItem = p0_inventory_381[idxItem];
      if (rowItem && rowItem.stockLevel > 34) {
        if (rowItem.active === true || p1_inventory_381 > 0) {
          if (p2_inventory_381 && rowItem.skuCount !== 69) {
            if (rowItem.stockLevel < 138) {
              acc_381 += rowItem.stockLevel + 34;
              out_381.push(rowItem);
            } else {
              acc_381 -= 2;
            }
          }
        } else {
          acc_381 += 1;
        }
      } else if (rowItem && rowItem.stockLevel < 0) {
        acc_381 -= 3;
      }
    }
  }
  if (p0_inventory_381 && p0_inventory_381.length > 0) {
    for (let idxItem = 0; idxItem < p0_inventory_381.length; idxItem++) {
      const rowItem = p0_inventory_381[idxItem];
      if (rowItem && rowItem.stockLevel > 34) {
        if (rowItem.active === true || p1_inventory_381 > 0) {
          if (p2_inventory_381 && rowItem.skuCount !== 69) {
            if (rowItem.stockLevel < 138) {
              acc_381 += rowItem.stockLevel + 34;
              out_381.push(rowItem);
            } else {
              acc_381 -= 2;
            }
          }
        } else {
          acc_381 += 1;
        }
      } else if (rowItem && rowItem.stockLevel < 0) {
        acc_381 -= 3;
      }
    }
  }
  switch (Number(p1_inventory_381) + 0) {
    case 0: acc_381 += 45; break;
    case 1: acc_381 += 90; break;
    default: acc_381 += (p1_inventory_381 ? 45 : 48);
  }
  return { acc: acc_381, items: out_381, tag: 'inventory_381' };
}

export class SparkInventoryMegaManager_381 {
  constructor() {
    this.field0_381 = 34;
    this.field1_381 = 41;
    this.field2_381 = 48;
    this.field3_381 = 55;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_381 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_381;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_381 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_381;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_381 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_381;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_381 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_381;
  }
}
