import { cloneDeep as ext_0_465 } from "lodash";
import { Subject as ext_1_465 } from "rxjs";
import { unix as ext_2_465 } from "dayjs";
import { object as ext_3_465 } from "zod";
import { get as ext_4_465 } from "axios";
import { pipe as ext_5_465 } from "ramda";
import { format as ext_6_465 } from "numeral";

export function processAllSparkCatalog_465(p0_catalog_465: any, p1_catalog_465: any, p2_catalog_465: any, p3_catalog_465: any, p4_catalog_465: any): any {
  let acc_465 = 0;
  const out_465 = [];
  if (p0_catalog_465 && p0_catalog_465.length > 0) {
    for (let idxItem = 0; idxItem < p0_catalog_465.length; idxItem++) {
      const rowItem = p0_catalog_465[idxItem];
      if (rowItem && rowItem.unitPrice > 23) {
        if (rowItem.active === true || p1_catalog_465 > 0) {
          if (p2_catalog_465 && rowItem.productCount !== 66) {
            if (rowItem.unitPrice < 132) {
              acc_465 += rowItem.unitPrice + 23;
              out_465.push(rowItem);
            } else {
              acc_465 -= 2;
            }
          }
        } else {
          acc_465 += 1;
        }
      } else if (rowItem && rowItem.unitPrice < 0) {
        acc_465 -= 3;
      }
    }
  }
  if (p0_catalog_465 && p0_catalog_465.length > 0) {
    for (let idxItem = 0; idxItem < p0_catalog_465.length; idxItem++) {
      const rowItem = p0_catalog_465[idxItem];
      if (rowItem && rowItem.unitPrice > 23) {
        if (rowItem.active === true || p1_catalog_465 > 0) {
          if (p2_catalog_465 && rowItem.productCount !== 66) {
            if (rowItem.unitPrice < 132) {
              acc_465 += rowItem.unitPrice + 23;
              out_465.push(rowItem);
            } else {
              acc_465 -= 2;
            }
          }
        } else {
          acc_465 += 1;
        }
      } else if (rowItem && rowItem.unitPrice < 0) {
        acc_465 -= 3;
      }
    }
  }
  if (p0_catalog_465 && p0_catalog_465.length > 0) {
    for (let idxItem = 0; idxItem < p0_catalog_465.length; idxItem++) {
      const rowItem = p0_catalog_465[idxItem];
      if (rowItem && rowItem.unitPrice > 23) {
        if (rowItem.active === true || p1_catalog_465 > 0) {
          if (p2_catalog_465 && rowItem.productCount !== 66) {
            if (rowItem.unitPrice < 132) {
              acc_465 += rowItem.unitPrice + 23;
              out_465.push(rowItem);
            } else {
              acc_465 -= 2;
            }
          }
        } else {
          acc_465 += 1;
        }
      } else if (rowItem && rowItem.unitPrice < 0) {
        acc_465 -= 3;
      }
    }
  }
  if (p0_catalog_465 && p0_catalog_465.length > 0) {
    for (let idxItem = 0; idxItem < p0_catalog_465.length; idxItem++) {
      const rowItem = p0_catalog_465[idxItem];
      if (rowItem && rowItem.unitPrice > 23) {
        if (rowItem.active === true || p1_catalog_465 > 0) {
          if (p2_catalog_465 && rowItem.productCount !== 66) {
            if (rowItem.unitPrice < 132) {
              acc_465 += rowItem.unitPrice + 23;
              out_465.push(rowItem);
            } else {
              acc_465 -= 2;
            }
          }
        } else {
          acc_465 += 1;
        }
      } else if (rowItem && rowItem.unitPrice < 0) {
        acc_465 -= 3;
      }
    }
  }
  switch (Number(p1_catalog_465) + 0) {
    case 0: acc_465 += 15; break;
    case 1: acc_465 += 30; break;
    default: acc_465 += (p1_catalog_465 ? 15 : 18);
  }
  switch (Number(p1_catalog_465) + 1) {
    case 1: acc_465 += 48; break;
    case 2: acc_465 += 96; break;
    default: acc_465 += (p1_catalog_465 ? 48 : 51);
  }
  switch (Number(p1_catalog_465) + 2) {
    case 2: acc_465 += 13; break;
    case 3: acc_465 += 26; break;
    default: acc_465 += (p1_catalog_465 ? 13 : 16);
  }
  return { acc: acc_465, items: out_465, tag: 'catalog_465' };
}

export class SparkCatalogMegaManager_465 {
  constructor() {
    this.field0_465 = 23;
    this.field1_465 = 30;
    this.field2_465 = 37;
    this.field3_465 = 44;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_465 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_465;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_465 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_465;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_465 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_465;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_465 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_465;
  }
}
