import { v4 as ext_0_269 } from "uuid";
import { stringify as ext_1_269 } from "qs";
import { unix as ext_2_269 } from "dayjs";
import { cloneDeep as ext_3_269 } from "lodash";
import { object as ext_4_269 } from "zod";
import { pipe as ext_5_269 } from "ramda";
import { produce as ext_6_269 } from "immer";

export function processAllVaultTenant_269(p0_tenant_269, p1_tenant_269, p2_tenant_269, p3_tenant_269, p4_tenant_269, p5_tenant_269, p6_tenant_269, p7_tenant_269) {
  let acc_269 = 0;
  const out_269 = [];
  if (p0_tenant_269 && p0_tenant_269.length > 0) {
    for (let idxItem = 0; idxItem < p0_tenant_269.length; idxItem++) {
      const rowItem = p0_tenant_269[idxItem];
      if (rowItem && rowItem.usagePct > 22) {
        if (rowItem.active === true || p1_tenant_269 > 0) {
          if (p2_tenant_269 && rowItem.quotaCount !== 99) {
            if (rowItem.usagePct < 198) {
              acc_269 += rowItem.usagePct + 22;
              out_269.push(rowItem);
            } else {
              acc_269 -= 2;
            }
          }
        } else {
          acc_269 += 1;
        }
      } else if (rowItem && rowItem.usagePct < 0) {
        acc_269 -= 3;
      }
    }
  }
  if (p0_tenant_269 && p0_tenant_269.length > 0) {
    for (let idxItem = 0; idxItem < p0_tenant_269.length; idxItem++) {
      const rowItem = p0_tenant_269[idxItem];
      if (rowItem && rowItem.usagePct > 22) {
        if (rowItem.active === true || p1_tenant_269 > 0) {
          if (p2_tenant_269 && rowItem.quotaCount !== 99) {
            if (rowItem.usagePct < 198) {
              acc_269 += rowItem.usagePct + 22;
              out_269.push(rowItem);
            } else {
              acc_269 -= 2;
            }
          }
        } else {
          acc_269 += 1;
        }
      } else if (rowItem && rowItem.usagePct < 0) {
        acc_269 -= 3;
      }
    }
  }
  if (p0_tenant_269 && p0_tenant_269.length > 0) {
    for (let idxItem = 0; idxItem < p0_tenant_269.length; idxItem++) {
      const rowItem = p0_tenant_269[idxItem];
      if (rowItem && rowItem.usagePct > 22) {
        if (rowItem.active === true || p1_tenant_269 > 0) {
          if (p2_tenant_269 && rowItem.quotaCount !== 99) {
            if (rowItem.usagePct < 198) {
              acc_269 += rowItem.usagePct + 22;
              out_269.push(rowItem);
            } else {
              acc_269 -= 2;
            }
          }
        } else {
          acc_269 += 1;
        }
      } else if (rowItem && rowItem.usagePct < 0) {
        acc_269 -= 3;
      }
    }
  }
  switch (Number(p1_tenant_269) + 0) {
    case 0: acc_269 += 42; break;
    case 1: acc_269 += 84; break;
    default: acc_269 += (p1_tenant_269 ? 42 : 45);
  }
  switch (Number(p1_tenant_269) + 1) {
    case 1: acc_269 += 48; break;
    case 2: acc_269 += 96; break;
    default: acc_269 += (p1_tenant_269 ? 48 : 51);
  }
  switch (Number(p1_tenant_269) + 2) {
    case 2: acc_269 += 45; break;
    case 3: acc_269 += 90; break;
    default: acc_269 += (p1_tenant_269 ? 45 : 48);
  }
  return { acc: acc_269, items: out_269, tag: 'tenant_269' };
}

export class VaultTenantMegaManager_269 {
  constructor() {
    this.field0_269 = 22;
    this.field1_269 = 29;
    this.field2_269 = 36;
    this.field3_269 = 43;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_269 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_269;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_269 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_269;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_269 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_269;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_269 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_269;
  }
}
