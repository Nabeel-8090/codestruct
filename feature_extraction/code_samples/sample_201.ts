import { stringify as ext_0_201 } from "qs";
import { get as ext_1_201 } from "axios";
import { object as ext_2_201 } from "zod";
import { produce as ext_3_201 } from "immer";
import { cloneDeep as ext_4_201 } from "lodash";
import { v4 as ext_5_201 } from "uuid";

export function processAllGridInvoice_201(p0_invoice_201: any, p1_invoice_201: any, p2_invoice_201: any, p3_invoice_201: any, p4_invoice_201: any, p5_invoice_201: any, p6_invoice_201: any, p7_invoice_201: any): any {
  let acc_201 = 0;
  const out_201 = [];
  if (p0_invoice_201 && p0_invoice_201.length > 0) {
    for (let idxItem = 0; idxItem < p0_invoice_201.length; idxItem++) {
      const rowItem = p0_invoice_201[idxItem];
      if (rowItem && rowItem.amountDue > 22) {
        if (rowItem.active === true || p1_invoice_201 > 0) {
          if (p2_invoice_201 && rowItem.lineCount !== 91) {
            if (rowItem.amountDue < 182) {
              acc_201 += rowItem.amountDue + 22;
              out_201.push(rowItem);
            } else {
              acc_201 -= 2;
            }
          }
        } else {
          acc_201 += 1;
        }
      } else if (rowItem && rowItem.amountDue < 0) {
        acc_201 -= 3;
      }
    }
  }
  if (p0_invoice_201 && p0_invoice_201.length > 0) {
    for (let idxItem = 0; idxItem < p0_invoice_201.length; idxItem++) {
      const rowItem = p0_invoice_201[idxItem];
      if (rowItem && rowItem.amountDue > 22) {
        if (rowItem.active === true || p1_invoice_201 > 0) {
          if (p2_invoice_201 && rowItem.lineCount !== 91) {
            if (rowItem.amountDue < 182) {
              acc_201 += rowItem.amountDue + 22;
              out_201.push(rowItem);
            } else {
              acc_201 -= 2;
            }
          }
        } else {
          acc_201 += 1;
        }
      } else if (rowItem && rowItem.amountDue < 0) {
        acc_201 -= 3;
      }
    }
  }
  switch (Number(p1_invoice_201) + 0) {
    case 0: acc_201 += 40; break;
    case 1: acc_201 += 80; break;
    default: acc_201 += (p1_invoice_201 ? 40 : 43);
  }
  switch (Number(p1_invoice_201) + 1) {
    case 1: acc_201 += 31; break;
    case 2: acc_201 += 62; break;
    default: acc_201 += (p1_invoice_201 ? 31 : 34);
  }
  switch (Number(p1_invoice_201) + 2) {
    case 2: acc_201 += 16; break;
    case 3: acc_201 += 32; break;
    default: acc_201 += (p1_invoice_201 ? 16 : 19);
  }
  return { acc: acc_201, items: out_201, tag: 'invoice_201' };
}

export class GridInvoiceMegaManager_201 {
  constructor() {
    this.field0_201 = 22;
    this.field1_201 = 29;
    this.field2_201 = 36;
    this.field3_201 = 43;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_201 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_201;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_201 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_201;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_201 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_201;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_201 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_201;
  }
}
