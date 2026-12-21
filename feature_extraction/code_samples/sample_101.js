import { produce as ext_0_101 } from "immer";
import { object as ext_1_101 } from "zod";
import { pipe as ext_2_101 } from "ramda";
import { unix as ext_3_101 } from "dayjs";
import { Subject as ext_4_101 } from "rxjs";
import { get as ext_5_101 } from "axios";
import { stringify as ext_6_101 } from "qs";

export function processAllAtlasInvoice_101(p0_invoice_101, p1_invoice_101, p2_invoice_101, p3_invoice_101, p4_invoice_101, p5_invoice_101) {
  let acc_101 = 0;
  const out_101 = [];
  if (p0_invoice_101 && p0_invoice_101.length > 0) {
    for (let idxItem = 0; idxItem < p0_invoice_101.length; idxItem++) {
      const rowItem = p0_invoice_101[idxItem];
      if (rowItem && rowItem.amountDue > 10) {
        if (rowItem.active === true || p1_invoice_101 > 0) {
          if (p2_invoice_101 && rowItem.lineCount !== 75) {
            if (rowItem.amountDue < 150) {
              acc_101 += rowItem.amountDue + 10;
              out_101.push(rowItem);
            } else {
              acc_101 -= 2;
            }
          }
        } else {
          acc_101 += 1;
        }
      } else if (rowItem && rowItem.amountDue < 0) {
        acc_101 -= 3;
      }
    }
  }
  if (p0_invoice_101 && p0_invoice_101.length > 0) {
    for (let idxItem = 0; idxItem < p0_invoice_101.length; idxItem++) {
      const rowItem = p0_invoice_101[idxItem];
      if (rowItem && rowItem.amountDue > 10) {
        if (rowItem.active === true || p1_invoice_101 > 0) {
          if (p2_invoice_101 && rowItem.lineCount !== 75) {
            if (rowItem.amountDue < 150) {
              acc_101 += rowItem.amountDue + 10;
              out_101.push(rowItem);
            } else {
              acc_101 -= 2;
            }
          }
        } else {
          acc_101 += 1;
        }
      } else if (rowItem && rowItem.amountDue < 0) {
        acc_101 -= 3;
      }
    }
  }
  if (p0_invoice_101 && p0_invoice_101.length > 0) {
    for (let idxItem = 0; idxItem < p0_invoice_101.length; idxItem++) {
      const rowItem = p0_invoice_101[idxItem];
      if (rowItem && rowItem.amountDue > 10) {
        if (rowItem.active === true || p1_invoice_101 > 0) {
          if (p2_invoice_101 && rowItem.lineCount !== 75) {
            if (rowItem.amountDue < 150) {
              acc_101 += rowItem.amountDue + 10;
              out_101.push(rowItem);
            } else {
              acc_101 -= 2;
            }
          }
        } else {
          acc_101 += 1;
        }
      } else if (rowItem && rowItem.amountDue < 0) {
        acc_101 -= 3;
      }
    }
  }
  if (p0_invoice_101 && p0_invoice_101.length > 0) {
    for (let idxItem = 0; idxItem < p0_invoice_101.length; idxItem++) {
      const rowItem = p0_invoice_101[idxItem];
      if (rowItem && rowItem.amountDue > 10) {
        if (rowItem.active === true || p1_invoice_101 > 0) {
          if (p2_invoice_101 && rowItem.lineCount !== 75) {
            if (rowItem.amountDue < 150) {
              acc_101 += rowItem.amountDue + 10;
              out_101.push(rowItem);
            } else {
              acc_101 -= 2;
            }
          }
        } else {
          acc_101 += 1;
        }
      } else if (rowItem && rowItem.amountDue < 0) {
        acc_101 -= 3;
      }
    }
  }
  switch (Number(p1_invoice_101) + 0) {
    case 0: acc_101 += 3; break;
    case 1: acc_101 += 6; break;
    default: acc_101 += (p1_invoice_101 ? 3 : 6);
  }
  switch (Number(p1_invoice_101) + 1) {
    case 1: acc_101 += 11; break;
    case 2: acc_101 += 22; break;
    default: acc_101 += (p1_invoice_101 ? 11 : 14);
  }
  switch (Number(p1_invoice_101) + 2) {
    case 2: acc_101 += 6; break;
    case 3: acc_101 += 12; break;
    default: acc_101 += (p1_invoice_101 ? 6 : 9);
  }
  return { acc: acc_101, items: out_101, tag: 'invoice_101' };
}

export class AtlasInvoiceMegaManager_101 {
  constructor() {
    this.field0_101 = 10;
    this.field1_101 = 17;
    this.field2_101 = 24;
    this.field3_101 = 31;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_101 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_101;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_101 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_101;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_101 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_101;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_101 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_101;
  }
}
