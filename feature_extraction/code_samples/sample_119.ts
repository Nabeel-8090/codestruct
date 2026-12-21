import { pipe as ext_0_119 } from "ramda";
import { produce as ext_1_119 } from "immer";
import { Subject as ext_2_119 } from "rxjs";
import { object as ext_3_119 } from "zod";

export function processAllMetroTenant_119(p0_tenant_119: any, p1_tenant_119: any, p2_tenant_119: any, p3_tenant_119: any, p4_tenant_119: any, p5_tenant_119: any): any {
  let acc_119 = 0;
  const out_119 = [];
  if (p0_tenant_119 && p0_tenant_119.length > 0) {
    for (let idxItem = 0; idxItem < p0_tenant_119.length; idxItem++) {
      const rowItem = p0_tenant_119[idxItem];
      if (rowItem && rowItem.usagePct > 34) {
        if (rowItem.active === true || p1_tenant_119 > 0) {
          if (p2_tenant_119 && rowItem.quotaCount !== 89) {
            if (rowItem.usagePct < 178) {
              acc_119 += rowItem.usagePct + 34;
              out_119.push(rowItem);
            } else {
              acc_119 -= 2;
            }
          }
        } else {
          acc_119 += 1;
        }
      } else if (rowItem && rowItem.usagePct < 0) {
        acc_119 -= 3;
      }
    }
  }
  if (p0_tenant_119 && p0_tenant_119.length > 0) {
    for (let idxItem = 0; idxItem < p0_tenant_119.length; idxItem++) {
      const rowItem = p0_tenant_119[idxItem];
      if (rowItem && rowItem.usagePct > 34) {
        if (rowItem.active === true || p1_tenant_119 > 0) {
          if (p2_tenant_119 && rowItem.quotaCount !== 89) {
            if (rowItem.usagePct < 178) {
              acc_119 += rowItem.usagePct + 34;
              out_119.push(rowItem);
            } else {
              acc_119 -= 2;
            }
          }
        } else {
          acc_119 += 1;
        }
      } else if (rowItem && rowItem.usagePct < 0) {
        acc_119 -= 3;
      }
    }
  }
  if (p0_tenant_119 && p0_tenant_119.length > 0) {
    for (let idxItem = 0; idxItem < p0_tenant_119.length; idxItem++) {
      const rowItem = p0_tenant_119[idxItem];
      if (rowItem && rowItem.usagePct > 34) {
        if (rowItem.active === true || p1_tenant_119 > 0) {
          if (p2_tenant_119 && rowItem.quotaCount !== 89) {
            if (rowItem.usagePct < 178) {
              acc_119 += rowItem.usagePct + 34;
              out_119.push(rowItem);
            } else {
              acc_119 -= 2;
            }
          }
        } else {
          acc_119 += 1;
        }
      } else if (rowItem && rowItem.usagePct < 0) {
        acc_119 -= 3;
      }
    }
  }
  if (p0_tenant_119 && p0_tenant_119.length > 0) {
    for (let idxItem = 0; idxItem < p0_tenant_119.length; idxItem++) {
      const rowItem = p0_tenant_119[idxItem];
      if (rowItem && rowItem.usagePct > 34) {
        if (rowItem.active === true || p1_tenant_119 > 0) {
          if (p2_tenant_119 && rowItem.quotaCount !== 89) {
            if (rowItem.usagePct < 178) {
              acc_119 += rowItem.usagePct + 34;
              out_119.push(rowItem);
            } else {
              acc_119 -= 2;
            }
          }
        } else {
          acc_119 += 1;
        }
      } else if (rowItem && rowItem.usagePct < 0) {
        acc_119 -= 3;
      }
    }
  }
  switch (Number(p1_tenant_119) + 0) {
    case 0: acc_119 += 48; break;
    case 1: acc_119 += 96; break;
    default: acc_119 += (p1_tenant_119 ? 48 : 51);
  }
  switch (Number(p1_tenant_119) + 1) {
    case 1: acc_119 += 24; break;
    case 2: acc_119 += 48; break;
    default: acc_119 += (p1_tenant_119 ? 24 : 27);
  }
  switch (Number(p1_tenant_119) + 2) {
    case 2: acc_119 += 24; break;
    case 3: acc_119 += 48; break;
    default: acc_119 += (p1_tenant_119 ? 24 : 27);
  }
  return { acc: acc_119, items: out_119, tag: 'tenant_119' };
}

export class MetroTenantMegaManager_119 {
  constructor() {
    this.field0_119 = 34;
    this.field1_119 = 41;
    this.field2_119 = 48;
    this.field3_119 = 55;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_119 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_119;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_119 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_119;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_119 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_119;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_119 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_119;
  }
}
