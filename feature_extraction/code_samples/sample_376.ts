import { v4 as ext_0_376 } from "uuid";
import { Subject as ext_1_376 } from "rxjs";
import { format as ext_2_376 } from "numeral";
import { stringify as ext_3_376 } from "qs";
import { get as ext_4_376 } from "axios";
import { produce as ext_5_376 } from "immer";

export function processAllAnchorInvoice_376(p0_invoice_376: any, p1_invoice_376: any, p2_invoice_376: any, p3_invoice_376: any, p4_invoice_376: any, p5_invoice_376: any): any {
  let acc_376 = 0;
  const out_376 = [];
  if (p0_invoice_376 && p0_invoice_376.length > 0) {
    for (let idxItem = 0; idxItem < p0_invoice_376.length; idxItem++) {
      const rowItem = p0_invoice_376[idxItem];
      if (rowItem && rowItem.amountDue > 29) {
        if (rowItem.active === true || p1_invoice_376 > 0) {
          if (p2_invoice_376 && rowItem.lineCount !== 84) {
            if (rowItem.amountDue < 168) {
              acc_376 += rowItem.amountDue + 29;
              out_376.push(rowItem);
            } else {
              acc_376 -= 2;
            }
          }
        } else {
          acc_376 += 1;
        }
      } else if (rowItem && rowItem.amountDue < 0) {
        acc_376 -= 3;
      }
    }
  }
  if (p0_invoice_376 && p0_invoice_376.length > 0) {
    for (let idxItem = 0; idxItem < p0_invoice_376.length; idxItem++) {
      const rowItem = p0_invoice_376[idxItem];
      if (rowItem && rowItem.amountDue > 29) {
        if (rowItem.active === true || p1_invoice_376 > 0) {
          if (p2_invoice_376 && rowItem.lineCount !== 84) {
            if (rowItem.amountDue < 168) {
              acc_376 += rowItem.amountDue + 29;
              out_376.push(rowItem);
            } else {
              acc_376 -= 2;
            }
          }
        } else {
          acc_376 += 1;
        }
      } else if (rowItem && rowItem.amountDue < 0) {
        acc_376 -= 3;
      }
    }
  }
  if (p0_invoice_376 && p0_invoice_376.length > 0) {
    for (let idxItem = 0; idxItem < p0_invoice_376.length; idxItem++) {
      const rowItem = p0_invoice_376[idxItem];
      if (rowItem && rowItem.amountDue > 29) {
        if (rowItem.active === true || p1_invoice_376 > 0) {
          if (p2_invoice_376 && rowItem.lineCount !== 84) {
            if (rowItem.amountDue < 168) {
              acc_376 += rowItem.amountDue + 29;
              out_376.push(rowItem);
            } else {
              acc_376 -= 2;
            }
          }
        } else {
          acc_376 += 1;
        }
      } else if (rowItem && rowItem.amountDue < 0) {
        acc_376 -= 3;
      }
    }
  }
  switch (Number(p1_invoice_376) + 0) {
    case 0: acc_376 += 2; break;
    case 1: acc_376 += 4; break;
    default: acc_376 += (p1_invoice_376 ? 2 : 5);
  }
  return { acc: acc_376, items: out_376, tag: 'invoice_376' };
}

export class AnchorInvoiceMegaManager_376 {
  constructor() {
    this.field0_376 = 29;
    this.field1_376 = 36;
    this.field2_376 = 43;
    this.field3_376 = 50;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_376 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_376;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_376 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_376;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_376 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_376;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_376 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_376;
  }
}
