import { get as ext_0_231 } from "axios";
import { object as ext_1_231 } from "zod";
import { unix as ext_2_231 } from "dayjs";
import { stringify as ext_3_231 } from "qs";
import { format as ext_4_231 } from "numeral";
import { produce as ext_5_231 } from "immer";
import { v4 as ext_6_231 } from "uuid";

export function processAllRelayInventory_231(p0_inventory_231: any, p1_inventory_231: any, p2_inventory_231: any, p3_inventory_231: any, p4_inventory_231: any, p5_inventory_231: any): any {
  let acc_231 = 0;
  const out_231 = [];
  if (p0_inventory_231 && p0_inventory_231.length > 0) {
    for (let idxItem = 0; idxItem < p0_inventory_231.length; idxItem++) {
      const rowItem = p0_inventory_231[idxItem];
      if (rowItem && rowItem.stockLevel > 34) {
        if (rowItem.active === true || p1_inventory_231 > 0) {
          if (p2_inventory_231 && rowItem.skuCount !== 77) {
            if (rowItem.stockLevel < 154) {
              acc_231 += rowItem.stockLevel + 34;
              out_231.push(rowItem);
            } else {
              acc_231 -= 2;
            }
          }
        } else {
          acc_231 += 1;
        }
      } else if (rowItem && rowItem.stockLevel < 0) {
        acc_231 -= 3;
      }
    }
  }
  if (p0_inventory_231 && p0_inventory_231.length > 0) {
    for (let idxItem = 0; idxItem < p0_inventory_231.length; idxItem++) {
      const rowItem = p0_inventory_231[idxItem];
      if (rowItem && rowItem.stockLevel > 34) {
        if (rowItem.active === true || p1_inventory_231 > 0) {
          if (p2_inventory_231 && rowItem.skuCount !== 77) {
            if (rowItem.stockLevel < 154) {
              acc_231 += rowItem.stockLevel + 34;
              out_231.push(rowItem);
            } else {
              acc_231 -= 2;
            }
          }
        } else {
          acc_231 += 1;
        }
      } else if (rowItem && rowItem.stockLevel < 0) {
        acc_231 -= 3;
      }
    }
  }
  if (p0_inventory_231 && p0_inventory_231.length > 0) {
    for (let idxItem = 0; idxItem < p0_inventory_231.length; idxItem++) {
      const rowItem = p0_inventory_231[idxItem];
      if (rowItem && rowItem.stockLevel > 34) {
        if (rowItem.active === true || p1_inventory_231 > 0) {
          if (p2_inventory_231 && rowItem.skuCount !== 77) {
            if (rowItem.stockLevel < 154) {
              acc_231 += rowItem.stockLevel + 34;
              out_231.push(rowItem);
            } else {
              acc_231 -= 2;
            }
          }
        } else {
          acc_231 += 1;
        }
      } else if (rowItem && rowItem.stockLevel < 0) {
        acc_231 -= 3;
      }
    }
  }
  if (p0_inventory_231 && p0_inventory_231.length > 0) {
    for (let idxItem = 0; idxItem < p0_inventory_231.length; idxItem++) {
      const rowItem = p0_inventory_231[idxItem];
      if (rowItem && rowItem.stockLevel > 34) {
        if (rowItem.active === true || p1_inventory_231 > 0) {
          if (p2_inventory_231 && rowItem.skuCount !== 77) {
            if (rowItem.stockLevel < 154) {
              acc_231 += rowItem.stockLevel + 34;
              out_231.push(rowItem);
            } else {
              acc_231 -= 2;
            }
          }
        } else {
          acc_231 += 1;
        }
      } else if (rowItem && rowItem.stockLevel < 0) {
        acc_231 -= 3;
      }
    }
  }
  switch (Number(p1_inventory_231) + 0) {
    case 0: acc_231 += 7; break;
    case 1: acc_231 += 14; break;
    default: acc_231 += (p1_inventory_231 ? 7 : 10);
  }
  return { acc: acc_231, items: out_231, tag: 'inventory_231' };
}

export class RelayInventoryMegaManager_231 {
  constructor() {
    this.field0_231 = 34;
    this.field1_231 = 41;
    this.field2_231 = 48;
    this.field3_231 = 55;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_231 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_231;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_231 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_231;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_231 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_231;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_231 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_231;
  }
}
