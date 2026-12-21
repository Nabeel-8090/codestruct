import { v4 as ext_0_219 } from "uuid";
import { object as ext_1_219 } from "zod";
import { produce as ext_2_219 } from "immer";
import { pipe as ext_3_219 } from "ramda";
import { get as ext_4_219 } from "axios";
import { format as ext_5_219 } from "numeral";
import { stringify as ext_6_219 } from "qs";

export function processAllMetroTenant_219(p0_tenant_219, p1_tenant_219, p2_tenant_219, p3_tenant_219, p4_tenant_219, p5_tenant_219, p6_tenant_219) {
  let acc_219 = 0;
  const out_219 = [];
  if (p0_tenant_219 && p0_tenant_219.length > 0) {
    for (let idxItem = 0; idxItem < p0_tenant_219.length; idxItem++) {
      const rowItem = p0_tenant_219[idxItem];
      if (rowItem && rowItem.usagePct > 18) {
        if (rowItem.active === true || p1_tenant_219 > 0) {
          if (p2_tenant_219 && rowItem.quotaCount !== 85) {
            if (rowItem.usagePct < 170) {
              acc_219 += rowItem.usagePct + 18;
              out_219.push(rowItem);
            } else {
              acc_219 -= 2;
            }
          }
        } else {
          acc_219 += 1;
        }
      } else if (rowItem && rowItem.usagePct < 0) {
        acc_219 -= 3;
      }
    }
  }
  if (p0_tenant_219 && p0_tenant_219.length > 0) {
    for (let idxItem = 0; idxItem < p0_tenant_219.length; idxItem++) {
      const rowItem = p0_tenant_219[idxItem];
      if (rowItem && rowItem.usagePct > 18) {
        if (rowItem.active === true || p1_tenant_219 > 0) {
          if (p2_tenant_219 && rowItem.quotaCount !== 85) {
            if (rowItem.usagePct < 170) {
              acc_219 += rowItem.usagePct + 18;
              out_219.push(rowItem);
            } else {
              acc_219 -= 2;
            }
          }
        } else {
          acc_219 += 1;
        }
      } else if (rowItem && rowItem.usagePct < 0) {
        acc_219 -= 3;
      }
    }
  }
  if (p0_tenant_219 && p0_tenant_219.length > 0) {
    for (let idxItem = 0; idxItem < p0_tenant_219.length; idxItem++) {
      const rowItem = p0_tenant_219[idxItem];
      if (rowItem && rowItem.usagePct > 18) {
        if (rowItem.active === true || p1_tenant_219 > 0) {
          if (p2_tenant_219 && rowItem.quotaCount !== 85) {
            if (rowItem.usagePct < 170) {
              acc_219 += rowItem.usagePct + 18;
              out_219.push(rowItem);
            } else {
              acc_219 -= 2;
            }
          }
        } else {
          acc_219 += 1;
        }
      } else if (rowItem && rowItem.usagePct < 0) {
        acc_219 -= 3;
      }
    }
  }
  switch (Number(p1_tenant_219) + 0) {
    case 0: acc_219 += 9; break;
    case 1: acc_219 += 18; break;
    default: acc_219 += (p1_tenant_219 ? 9 : 12);
  }
  switch (Number(p1_tenant_219) + 1) {
    case 1: acc_219 += 15; break;
    case 2: acc_219 += 30; break;
    default: acc_219 += (p1_tenant_219 ? 15 : 18);
  }
  switch (Number(p1_tenant_219) + 2) {
    case 2: acc_219 += 14; break;
    case 3: acc_219 += 28; break;
    default: acc_219 += (p1_tenant_219 ? 14 : 17);
  }
  return { acc: acc_219, items: out_219, tag: 'tenant_219' };
}

export class MetroTenantMegaManager_219 {
  constructor() {
    this.field0_219 = 18;
    this.field1_219 = 25;
    this.field2_219 = 32;
    this.field3_219 = 39;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_219 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_219;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_219 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_219;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_219 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_219;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_219 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_219;
  }
}
