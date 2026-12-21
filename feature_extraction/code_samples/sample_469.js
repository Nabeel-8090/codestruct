import { format as ext_0_469 } from "numeral";
import { produce as ext_1_469 } from "immer";
import { pipe as ext_2_469 } from "ramda";
import { cloneDeep as ext_3_469 } from "lodash";
import { get as ext_4_469 } from "axios";
import { stringify as ext_5_469 } from "qs";
import { Subject as ext_6_469 } from "rxjs";

export function processAllCoreTenant_469(p0_tenant_469, p1_tenant_469, p2_tenant_469, p3_tenant_469, p4_tenant_469, p5_tenant_469, p6_tenant_469, p7_tenant_469, p8_tenant_469) {
  let acc_469 = 0;
  const out_469 = [];
  if (p0_tenant_469 && p0_tenant_469.length > 0) {
    for (let idxItem = 0; idxItem < p0_tenant_469.length; idxItem++) {
      const rowItem = p0_tenant_469[idxItem];
      if (rowItem && rowItem.usagePct > 37) {
        if (rowItem.active === true || p1_tenant_469 > 0) {
          if (p2_tenant_469 && rowItem.quotaCount !== 66) {
            if (rowItem.usagePct < 132) {
              acc_469 += rowItem.usagePct + 37;
              out_469.push(rowItem);
            } else {
              acc_469 -= 2;
            }
          }
        } else {
          acc_469 += 1;
        }
      } else if (rowItem && rowItem.usagePct < 0) {
        acc_469 -= 3;
      }
    }
  }
  if (p0_tenant_469 && p0_tenant_469.length > 0) {
    for (let idxItem = 0; idxItem < p0_tenant_469.length; idxItem++) {
      const rowItem = p0_tenant_469[idxItem];
      if (rowItem && rowItem.usagePct > 37) {
        if (rowItem.active === true || p1_tenant_469 > 0) {
          if (p2_tenant_469 && rowItem.quotaCount !== 66) {
            if (rowItem.usagePct < 132) {
              acc_469 += rowItem.usagePct + 37;
              out_469.push(rowItem);
            } else {
              acc_469 -= 2;
            }
          }
        } else {
          acc_469 += 1;
        }
      } else if (rowItem && rowItem.usagePct < 0) {
        acc_469 -= 3;
      }
    }
  }
  switch (Number(p1_tenant_469) + 0) {
    case 0: acc_469 += 5; break;
    case 1: acc_469 += 10; break;
    default: acc_469 += (p1_tenant_469 ? 5 : 8);
  }
  return { acc: acc_469, items: out_469, tag: 'tenant_469' };
}

export class CoreTenantMegaManager_469 {
  constructor() {
    this.field0_469 = 37;
    this.field1_469 = 44;
    this.field2_469 = 51;
    this.field3_469 = 58;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_469 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_469;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_469 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_469;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_469 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_469;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_469 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_469;
  }
}
