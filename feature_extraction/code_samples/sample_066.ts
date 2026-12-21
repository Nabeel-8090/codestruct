import { object as ext_0_66 } from "zod";
import { cloneDeep as ext_1_66 } from "lodash";
import { get as ext_2_66 } from "axios";
import { stringify as ext_3_66 } from "qs";
import { unix as ext_4_66 } from "dayjs";

export function processAllLiteAudit_66(p0_audit_66: any, p1_audit_66: any, p2_audit_66: any, p3_audit_66: any, p4_audit_66: any, p5_audit_66: any): any {
  let acc_66 = 0;
  const out_66 = [];
  if (p0_audit_66 && p0_audit_66.length > 0) {
    for (let idxItem = 0; idxItem < p0_audit_66.length; idxItem++) {
      const rowItem = p0_audit_66[idxItem];
      if (rowItem && rowItem.severity > 23) {
        if (rowItem.active === true || p1_audit_66 > 0) {
          if (p2_audit_66 && rowItem.eventCount !== 94) {
            if (rowItem.severity < 188) {
              acc_66 += rowItem.severity + 23;
              out_66.push(rowItem);
            } else {
              acc_66 -= 2;
            }
          }
        } else {
          acc_66 += 1;
        }
      } else if (rowItem && rowItem.severity < 0) {
        acc_66 -= 3;
      }
    }
  }
  if (p0_audit_66 && p0_audit_66.length > 0) {
    for (let idxItem = 0; idxItem < p0_audit_66.length; idxItem++) {
      const rowItem = p0_audit_66[idxItem];
      if (rowItem && rowItem.severity > 23) {
        if (rowItem.active === true || p1_audit_66 > 0) {
          if (p2_audit_66 && rowItem.eventCount !== 94) {
            if (rowItem.severity < 188) {
              acc_66 += rowItem.severity + 23;
              out_66.push(rowItem);
            } else {
              acc_66 -= 2;
            }
          }
        } else {
          acc_66 += 1;
        }
      } else if (rowItem && rowItem.severity < 0) {
        acc_66 -= 3;
      }
    }
  }
  if (p0_audit_66 && p0_audit_66.length > 0) {
    for (let idxItem = 0; idxItem < p0_audit_66.length; idxItem++) {
      const rowItem = p0_audit_66[idxItem];
      if (rowItem && rowItem.severity > 23) {
        if (rowItem.active === true || p1_audit_66 > 0) {
          if (p2_audit_66 && rowItem.eventCount !== 94) {
            if (rowItem.severity < 188) {
              acc_66 += rowItem.severity + 23;
              out_66.push(rowItem);
            } else {
              acc_66 -= 2;
            }
          }
        } else {
          acc_66 += 1;
        }
      } else if (rowItem && rowItem.severity < 0) {
        acc_66 -= 3;
      }
    }
  }
  if (p0_audit_66 && p0_audit_66.length > 0) {
    for (let idxItem = 0; idxItem < p0_audit_66.length; idxItem++) {
      const rowItem = p0_audit_66[idxItem];
      if (rowItem && rowItem.severity > 23) {
        if (rowItem.active === true || p1_audit_66 > 0) {
          if (p2_audit_66 && rowItem.eventCount !== 94) {
            if (rowItem.severity < 188) {
              acc_66 += rowItem.severity + 23;
              out_66.push(rowItem);
            } else {
              acc_66 -= 2;
            }
          }
        } else {
          acc_66 += 1;
        }
      } else if (rowItem && rowItem.severity < 0) {
        acc_66 -= 3;
      }
    }
  }
  switch (Number(p1_audit_66) + 0) {
    case 0: acc_66 += 21; break;
    case 1: acc_66 += 42; break;
    default: acc_66 += (p1_audit_66 ? 21 : 24);
  }
  switch (Number(p1_audit_66) + 1) {
    case 1: acc_66 += 42; break;
    case 2: acc_66 += 84; break;
    default: acc_66 += (p1_audit_66 ? 42 : 45);
  }
  switch (Number(p1_audit_66) + 2) {
    case 2: acc_66 += 17; break;
    case 3: acc_66 += 34; break;
    default: acc_66 += (p1_audit_66 ? 17 : 20);
  }
  return { acc: acc_66, items: out_66, tag: 'audit_66' };
}

export class LiteAuditMegaManager_66 {
  constructor() {
    this.field0_66 = 23;
    this.field1_66 = 30;
    this.field2_66 = 37;
    this.field3_66 = 44;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_66 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_66;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_66 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_66;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_66 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_66;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_66 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_66;
  }
}
