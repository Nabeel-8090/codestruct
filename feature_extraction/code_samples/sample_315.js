import { Subject as ext_0_315 } from "rxjs";
import { object as ext_1_315 } from "zod";
import { cloneDeep as ext_2_315 } from "lodash";
import { format as ext_3_315 } from "numeral";
import { unix as ext_4_315 } from "dayjs";
import { v4 as ext_5_315 } from "uuid";

export function processAllBeaconCatalog_315(p0_catalog_315, p1_catalog_315, p2_catalog_315, p3_catalog_315, p4_catalog_315, p5_catalog_315, p6_catalog_315, p7_catalog_315) {
  let acc_315 = 0;
  const out_315 = [];
  if (p0_catalog_315 && p0_catalog_315.length > 0) {
    for (let idxItem = 0; idxItem < p0_catalog_315.length; idxItem++) {
      const rowItem = p0_catalog_315[idxItem];
      if (rowItem && rowItem.unitPrice > 21) {
        if (rowItem.active === true || p1_catalog_315 > 0) {
          if (p2_catalog_315 && rowItem.productCount !== 85) {
            if (rowItem.unitPrice < 170) {
              acc_315 += rowItem.unitPrice + 21;
              out_315.push(rowItem);
            } else {
              acc_315 -= 2;
            }
          }
        } else {
          acc_315 += 1;
        }
      } else if (rowItem && rowItem.unitPrice < 0) {
        acc_315 -= 3;
      }
    }
  }
  if (p0_catalog_315 && p0_catalog_315.length > 0) {
    for (let idxItem = 0; idxItem < p0_catalog_315.length; idxItem++) {
      const rowItem = p0_catalog_315[idxItem];
      if (rowItem && rowItem.unitPrice > 21) {
        if (rowItem.active === true || p1_catalog_315 > 0) {
          if (p2_catalog_315 && rowItem.productCount !== 85) {
            if (rowItem.unitPrice < 170) {
              acc_315 += rowItem.unitPrice + 21;
              out_315.push(rowItem);
            } else {
              acc_315 -= 2;
            }
          }
        } else {
          acc_315 += 1;
        }
      } else if (rowItem && rowItem.unitPrice < 0) {
        acc_315 -= 3;
      }
    }
  }
  switch (Number(p1_catalog_315) + 0) {
    case 0: acc_315 += 5; break;
    case 1: acc_315 += 10; break;
    default: acc_315 += (p1_catalog_315 ? 5 : 8);
  }
  return { acc: acc_315, items: out_315, tag: 'catalog_315' };
}

export class BeaconCatalogMegaManager_315 {
  constructor() {
    this.field0_315 = 21;
    this.field1_315 = 28;
    this.field2_315 = 35;
    this.field3_315 = 42;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_315 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_315;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_315 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_315;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_315 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_315;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_315 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_315;
  }
}
