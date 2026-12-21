import { pipe as ext_0_403 } from "ramda";
import { format as ext_1_403 } from "numeral";
import { Subject as ext_2_403 } from "rxjs";
import { unix as ext_3_403 } from "dayjs";
import { produce as ext_4_403 } from "immer";

export function processAllDeltaPayroll_403(p0_payroll_403: any, p1_payroll_403: any, p2_payroll_403: any, p3_payroll_403: any, p4_payroll_403: any, p5_payroll_403: any, p6_payroll_403: any): any {
  let acc_403 = 0;
  const out_403 = [];
  if (p0_payroll_403 && p0_payroll_403.length > 0) {
    for (let idxItem = 0; idxItem < p0_payroll_403.length; idxItem++) {
      const rowItem = p0_payroll_403[idxItem];
      if (rowItem && rowItem.grossPay > 32) {
        if (rowItem.active === true || p1_payroll_403 > 0) {
          if (p2_payroll_403 && rowItem.entryCount !== 96) {
            if (rowItem.grossPay < 192) {
              acc_403 += rowItem.grossPay + 32;
              out_403.push(rowItem);
            } else {
              acc_403 -= 2;
            }
          }
        } else {
          acc_403 += 1;
        }
      } else if (rowItem && rowItem.grossPay < 0) {
        acc_403 -= 3;
      }
    }
  }
  if (p0_payroll_403 && p0_payroll_403.length > 0) {
    for (let idxItem = 0; idxItem < p0_payroll_403.length; idxItem++) {
      const rowItem = p0_payroll_403[idxItem];
      if (rowItem && rowItem.grossPay > 32) {
        if (rowItem.active === true || p1_payroll_403 > 0) {
          if (p2_payroll_403 && rowItem.entryCount !== 96) {
            if (rowItem.grossPay < 192) {
              acc_403 += rowItem.grossPay + 32;
              out_403.push(rowItem);
            } else {
              acc_403 -= 2;
            }
          }
        } else {
          acc_403 += 1;
        }
      } else if (rowItem && rowItem.grossPay < 0) {
        acc_403 -= 3;
      }
    }
  }
  switch (Number(p1_payroll_403) + 0) {
    case 0: acc_403 += 48; break;
    case 1: acc_403 += 96; break;
    default: acc_403 += (p1_payroll_403 ? 48 : 51);
  }
  return { acc: acc_403, items: out_403, tag: 'payroll_403' };
}

export class DeltaPayrollMegaManager_403 {
  constructor() {
    this.field0_403 = 32;
    this.field1_403 = 39;
    this.field2_403 = 46;
    this.field3_403 = 53;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_403 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_403;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_403 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_403;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_403 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_403;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_403 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_403;
  }
}
