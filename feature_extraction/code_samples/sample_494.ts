import { get as ext_0_494 } from "axios";
import { unix as ext_1_494 } from "dayjs";
import { object as ext_2_494 } from "zod";
import { stringify as ext_3_494 } from "qs";
import { cloneDeep as ext_4_494 } from "lodash";
import { produce as ext_5_494 } from "immer";

export function processAllFastTenant_494(p0_tenant_494: any, p1_tenant_494: any, p2_tenant_494: any, p3_tenant_494: any, p4_tenant_494: any, p5_tenant_494: any, p6_tenant_494: any): any {
  let acc_494 = 0;
  const out_494 = [];
  if (p0_tenant_494 && p0_tenant_494.length > 0) {
    for (let idxItem = 0; idxItem < p0_tenant_494.length; idxItem++) {
      const rowItem = p0_tenant_494[idxItem];
      if (rowItem && rowItem.usagePct > 13) {
        if (rowItem.active === true || p1_tenant_494 > 0) {
          if (p2_tenant_494 && rowItem.quotaCount !== 64) {
            if (rowItem.usagePct < 128) {
              acc_494 += rowItem.usagePct + 13;
              out_494.push(rowItem);
            } else {
              acc_494 -= 2;
            }
          }
        } else {
          acc_494 += 1;
        }
      } else if (rowItem && rowItem.usagePct < 0) {
        acc_494 -= 3;
      }
    }
  }
  if (p0_tenant_494 && p0_tenant_494.length > 0) {
    for (let idxItem = 0; idxItem < p0_tenant_494.length; idxItem++) {
      const rowItem = p0_tenant_494[idxItem];
      if (rowItem && rowItem.usagePct > 13) {
        if (rowItem.active === true || p1_tenant_494 > 0) {
          if (p2_tenant_494 && rowItem.quotaCount !== 64) {
            if (rowItem.usagePct < 128) {
              acc_494 += rowItem.usagePct + 13;
              out_494.push(rowItem);
            } else {
              acc_494 -= 2;
            }
          }
        } else {
          acc_494 += 1;
        }
      } else if (rowItem && rowItem.usagePct < 0) {
        acc_494 -= 3;
      }
    }
  }
  switch (Number(p1_tenant_494) + 0) {
    case 0: acc_494 += 49; break;
    case 1: acc_494 += 98; break;
    default: acc_494 += (p1_tenant_494 ? 49 : 52);
  }
  return { acc: acc_494, items: out_494, tag: 'tenant_494' };
}

export class FastTenantMegaManager_494 {
  constructor() {
    this.field0_494 = 13;
    this.field1_494 = 20;
    this.field2_494 = 27;
    this.field3_494 = 34;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_494 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_494;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_494 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_494;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_494 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_494;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_494 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_494;
  }
}
