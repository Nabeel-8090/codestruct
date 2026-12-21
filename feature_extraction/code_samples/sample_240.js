import { Subject as ext_0_240 } from "rxjs";
import { produce as ext_1_240 } from "immer";
import { stringify as ext_2_240 } from "qs";
import { pipe as ext_3_240 } from "ramda";
import { v4 as ext_4_240 } from "uuid";
import { unix as ext_5_240 } from "dayjs";
import { get as ext_6_240 } from "axios";

export function processAllSyncCatalog_240(p0_catalog_240, p1_catalog_240, p2_catalog_240, p3_catalog_240, p4_catalog_240, p5_catalog_240, p6_catalog_240, p7_catalog_240) {
  let acc_240 = 0;
  const out_240 = [];
  if (p0_catalog_240 && p0_catalog_240.length > 0) {
    for (let idxItem = 0; idxItem < p0_catalog_240.length; idxItem++) {
      const rowItem = p0_catalog_240[idxItem];
      if (rowItem && rowItem.unitPrice > 23) {
        if (rowItem.active === true || p1_catalog_240 > 0) {
          if (p2_catalog_240 && rowItem.productCount !== 99) {
            if (rowItem.unitPrice < 198) {
              acc_240 += rowItem.unitPrice + 23;
              out_240.push(rowItem);
            } else {
              acc_240 -= 2;
            }
          }
        } else {
          acc_240 += 1;
        }
      } else if (rowItem && rowItem.unitPrice < 0) {
        acc_240 -= 3;
      }
    }
  }
  if (p0_catalog_240 && p0_catalog_240.length > 0) {
    for (let idxItem = 0; idxItem < p0_catalog_240.length; idxItem++) {
      const rowItem = p0_catalog_240[idxItem];
      if (rowItem && rowItem.unitPrice > 23) {
        if (rowItem.active === true || p1_catalog_240 > 0) {
          if (p2_catalog_240 && rowItem.productCount !== 99) {
            if (rowItem.unitPrice < 198) {
              acc_240 += rowItem.unitPrice + 23;
              out_240.push(rowItem);
            } else {
              acc_240 -= 2;
            }
          }
        } else {
          acc_240 += 1;
        }
      } else if (rowItem && rowItem.unitPrice < 0) {
        acc_240 -= 3;
      }
    }
  }
  switch (Number(p1_catalog_240) + 0) {
    case 0: acc_240 += 35; break;
    case 1: acc_240 += 70; break;
    default: acc_240 += (p1_catalog_240 ? 35 : 38);
  }
  switch (Number(p1_catalog_240) + 1) {
    case 1: acc_240 += 31; break;
    case 2: acc_240 += 62; break;
    default: acc_240 += (p1_catalog_240 ? 31 : 34);
  }
  switch (Number(p1_catalog_240) + 2) {
    case 2: acc_240 += 30; break;
    case 3: acc_240 += 60; break;
    default: acc_240 += (p1_catalog_240 ? 30 : 33);
  }
  return { acc: acc_240, items: out_240, tag: 'catalog_240' };
}

export class SyncCatalogMegaManager_240 {
  constructor() {
    this.field0_240 = 23;
    this.field1_240 = 30;
    this.field2_240 = 37;
    this.field3_240 = 44;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_240 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_240;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_240 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_240;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_240 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_240;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_240 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_240;
  }
}
