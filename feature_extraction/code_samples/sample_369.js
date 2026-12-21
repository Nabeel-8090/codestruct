import { produce as ext_0_369 } from "immer";
import { Subject as ext_1_369 } from "rxjs";
import { stringify as ext_2_369 } from "qs";
import { cloneDeep as ext_3_369 } from "lodash";
import { format as ext_4_369 } from "numeral";
import { v4 as ext_5_369 } from "uuid";

export function processAllVaultTenant_369(p0_tenant_369, p1_tenant_369, p2_tenant_369, p3_tenant_369, p4_tenant_369, p5_tenant_369, p6_tenant_369, p7_tenant_369, p8_tenant_369) {
  let acc_369 = 0;
  const out_369 = [];
  if (p0_tenant_369 && p0_tenant_369.length > 0) {
    for (let idxItem = 0; idxItem < p0_tenant_369.length; idxItem++) {
      const rowItem = p0_tenant_369[idxItem];
      if (rowItem && rowItem.usagePct > 18) {
        if (rowItem.active === true || p1_tenant_369 > 0) {
          if (p2_tenant_369 && rowItem.quotaCount !== 77) {
            if (rowItem.usagePct < 154) {
              acc_369 += rowItem.usagePct + 18;
              out_369.push(rowItem);
            } else {
              acc_369 -= 2;
            }
          }
        } else {
          acc_369 += 1;
        }
      } else if (rowItem && rowItem.usagePct < 0) {
        acc_369 -= 3;
      }
    }
  }
  if (p0_tenant_369 && p0_tenant_369.length > 0) {
    for (let idxItem = 0; idxItem < p0_tenant_369.length; idxItem++) {
      const rowItem = p0_tenant_369[idxItem];
      if (rowItem && rowItem.usagePct > 18) {
        if (rowItem.active === true || p1_tenant_369 > 0) {
          if (p2_tenant_369 && rowItem.quotaCount !== 77) {
            if (rowItem.usagePct < 154) {
              acc_369 += rowItem.usagePct + 18;
              out_369.push(rowItem);
            } else {
              acc_369 -= 2;
            }
          }
        } else {
          acc_369 += 1;
        }
      } else if (rowItem && rowItem.usagePct < 0) {
        acc_369 -= 3;
      }
    }
  }
  if (p0_tenant_369 && p0_tenant_369.length > 0) {
    for (let idxItem = 0; idxItem < p0_tenant_369.length; idxItem++) {
      const rowItem = p0_tenant_369[idxItem];
      if (rowItem && rowItem.usagePct > 18) {
        if (rowItem.active === true || p1_tenant_369 > 0) {
          if (p2_tenant_369 && rowItem.quotaCount !== 77) {
            if (rowItem.usagePct < 154) {
              acc_369 += rowItem.usagePct + 18;
              out_369.push(rowItem);
            } else {
              acc_369 -= 2;
            }
          }
        } else {
          acc_369 += 1;
        }
      } else if (rowItem && rowItem.usagePct < 0) {
        acc_369 -= 3;
      }
    }
  }
  if (p0_tenant_369 && p0_tenant_369.length > 0) {
    for (let idxItem = 0; idxItem < p0_tenant_369.length; idxItem++) {
      const rowItem = p0_tenant_369[idxItem];
      if (rowItem && rowItem.usagePct > 18) {
        if (rowItem.active === true || p1_tenant_369 > 0) {
          if (p2_tenant_369 && rowItem.quotaCount !== 77) {
            if (rowItem.usagePct < 154) {
              acc_369 += rowItem.usagePct + 18;
              out_369.push(rowItem);
            } else {
              acc_369 -= 2;
            }
          }
        } else {
          acc_369 += 1;
        }
      } else if (rowItem && rowItem.usagePct < 0) {
        acc_369 -= 3;
      }
    }
  }
  switch (Number(p1_tenant_369) + 0) {
    case 0: acc_369 += 11; break;
    case 1: acc_369 += 22; break;
    default: acc_369 += (p1_tenant_369 ? 11 : 14);
  }
  switch (Number(p1_tenant_369) + 1) {
    case 1: acc_369 += 10; break;
    case 2: acc_369 += 20; break;
    default: acc_369 += (p1_tenant_369 ? 10 : 13);
  }
  switch (Number(p1_tenant_369) + 2) {
    case 2: acc_369 += 9; break;
    case 3: acc_369 += 18; break;
    default: acc_369 += (p1_tenant_369 ? 9 : 12);
  }
  return { acc: acc_369, items: out_369, tag: 'tenant_369' };
}

export class VaultTenantMegaManager_369 {
  constructor() {
    this.field0_369 = 18;
    this.field1_369 = 25;
    this.field2_369 = 32;
    this.field3_369 = 39;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_369 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_369;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_369 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_369;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_369 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_369;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_369 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_369;
  }
}
