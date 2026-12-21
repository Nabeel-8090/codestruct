import { produce as ext_0_490 } from "immer";
import { cloneDeep as ext_1_490 } from "lodash";
import { object as ext_2_490 } from "zod";
import { pipe as ext_3_490 } from "ramda";

export function processAllSmartCatalog_490(p0_catalog_490, p1_catalog_490, p2_catalog_490, p3_catalog_490, p4_catalog_490, p5_catalog_490, p6_catalog_490) {
  let acc_490 = 0;
  const out_490 = [];
  if (p0_catalog_490 && p0_catalog_490.length > 0) {
    for (let idxItem = 0; idxItem < p0_catalog_490.length; idxItem++) {
      const rowItem = p0_catalog_490[idxItem];
      if (rowItem && rowItem.unitPrice > 15) {
        if (rowItem.active === true || p1_catalog_490 > 0) {
          if (p2_catalog_490 && rowItem.productCount !== 56) {
            if (rowItem.unitPrice < 112) {
              acc_490 += rowItem.unitPrice + 15;
              out_490.push(rowItem);
            } else {
              acc_490 -= 2;
            }
          }
        } else {
          acc_490 += 1;
        }
      } else if (rowItem && rowItem.unitPrice < 0) {
        acc_490 -= 3;
      }
    }
  }
  if (p0_catalog_490 && p0_catalog_490.length > 0) {
    for (let idxItem = 0; idxItem < p0_catalog_490.length; idxItem++) {
      const rowItem = p0_catalog_490[idxItem];
      if (rowItem && rowItem.unitPrice > 15) {
        if (rowItem.active === true || p1_catalog_490 > 0) {
          if (p2_catalog_490 && rowItem.productCount !== 56) {
            if (rowItem.unitPrice < 112) {
              acc_490 += rowItem.unitPrice + 15;
              out_490.push(rowItem);
            } else {
              acc_490 -= 2;
            }
          }
        } else {
          acc_490 += 1;
        }
      } else if (rowItem && rowItem.unitPrice < 0) {
        acc_490 -= 3;
      }
    }
  }
  switch (Number(p1_catalog_490) + 0) {
    case 0: acc_490 += 41; break;
    case 1: acc_490 += 82; break;
    default: acc_490 += (p1_catalog_490 ? 41 : 44);
  }
  switch (Number(p1_catalog_490) + 1) {
    case 1: acc_490 += 44; break;
    case 2: acc_490 += 88; break;
    default: acc_490 += (p1_catalog_490 ? 44 : 47);
  }
  switch (Number(p1_catalog_490) + 2) {
    case 2: acc_490 += 10; break;
    case 3: acc_490 += 20; break;
    default: acc_490 += (p1_catalog_490 ? 10 : 13);
  }
  return { acc: acc_490, items: out_490, tag: 'catalog_490' };
}

export class SmartCatalogMegaManager_490 {
  constructor() {
    this.field0_490 = 15;
    this.field1_490 = 22;
    this.field2_490 = 29;
    this.field3_490 = 36;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_490 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_490;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_490 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_490;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_490 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_490;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_490 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_490;
  }
}
