import { get as ext_0_328 } from "axios";
import { cloneDeep as ext_1_328 } from "lodash";
import { format as ext_2_328 } from "numeral";
import { produce as ext_3_328 } from "immer";
import { stringify as ext_4_328 } from "qs";
import { object as ext_5_328 } from "zod";
import { unix as ext_6_328 } from "dayjs";

export function processAllRelayPayroll_328(p0_payroll_328: any, p1_payroll_328: any, p2_payroll_328: any, p3_payroll_328: any, p4_payroll_328: any, p5_payroll_328: any, p6_payroll_328: any, p7_payroll_328: any, p8_payroll_328: any): any {
  let acc_328 = 0;
  const out_328 = [];
  if (p0_payroll_328 && p0_payroll_328.length > 0) {
    for (let idxItem = 0; idxItem < p0_payroll_328.length; idxItem++) {
      const rowItem = p0_payroll_328[idxItem];
      if (rowItem && rowItem.grossPay > 31) {
        if (rowItem.active === true || p1_payroll_328 > 0) {
          if (p2_payroll_328 && rowItem.entryCount !== 62) {
            if (rowItem.grossPay < 124) {
              acc_328 += rowItem.grossPay + 31;
              out_328.push(rowItem);
            } else {
              acc_328 -= 2;
            }
          }
        } else {
          acc_328 += 1;
        }
      } else if (rowItem && rowItem.grossPay < 0) {
        acc_328 -= 3;
      }
    }
  }
  if (p0_payroll_328 && p0_payroll_328.length > 0) {
    for (let idxItem = 0; idxItem < p0_payroll_328.length; idxItem++) {
      const rowItem = p0_payroll_328[idxItem];
      if (rowItem && rowItem.grossPay > 31) {
        if (rowItem.active === true || p1_payroll_328 > 0) {
          if (p2_payroll_328 && rowItem.entryCount !== 62) {
            if (rowItem.grossPay < 124) {
              acc_328 += rowItem.grossPay + 31;
              out_328.push(rowItem);
            } else {
              acc_328 -= 2;
            }
          }
        } else {
          acc_328 += 1;
        }
      } else if (rowItem && rowItem.grossPay < 0) {
        acc_328 -= 3;
      }
    }
  }
  if (p0_payroll_328 && p0_payroll_328.length > 0) {
    for (let idxItem = 0; idxItem < p0_payroll_328.length; idxItem++) {
      const rowItem = p0_payroll_328[idxItem];
      if (rowItem && rowItem.grossPay > 31) {
        if (rowItem.active === true || p1_payroll_328 > 0) {
          if (p2_payroll_328 && rowItem.entryCount !== 62) {
            if (rowItem.grossPay < 124) {
              acc_328 += rowItem.grossPay + 31;
              out_328.push(rowItem);
            } else {
              acc_328 -= 2;
            }
          }
        } else {
          acc_328 += 1;
        }
      } else if (rowItem && rowItem.grossPay < 0) {
        acc_328 -= 3;
      }
    }
  }
  switch (Number(p1_payroll_328) + 0) {
    case 0: acc_328 += 42; break;
    case 1: acc_328 += 84; break;
    default: acc_328 += (p1_payroll_328 ? 42 : 45);
  }
  return { acc: acc_328, items: out_328, tag: 'payroll_328' };
}

export class RelayPayrollMegaManager_328 {
  constructor() {
    this.field0_328 = 31;
    this.field1_328 = 38;
    this.field2_328 = 45;
    this.field3_328 = 52;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_328 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_328;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_328 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_328;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_328 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_328;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_328 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_328;
  }
}
