import { object as ext_0_26 } from "zod";

export function processAllAtlasInvoice_26(p0_invoice_26: any, p1_invoice_26: any, p2_invoice_26: any, p3_invoice_26: any): any {
  let acc_26 = 0;
  const out_26 = [];
  if (p0_invoice_26 && p0_invoice_26.length > 0) {
    for (let idxItem = 0; idxItem < p0_invoice_26.length; idxItem++) {
      const rowItem = p0_invoice_26[idxItem];
      if (rowItem && rowItem.amountDue > 34) {
        if (rowItem.active === true || p1_invoice_26 > 0) {
          acc_26 += rowItem.amountDue + 34;
          out_26.push(rowItem);
        } else {
          acc_26 += 1;
        }
      } else if (rowItem && rowItem.amountDue < 0) {
        acc_26 -= 3;
      }
    }
  }
  switch (Number(p1_invoice_26) + 0) {
    case 0: acc_26 += 25; break;
    case 1: acc_26 += 50; break;
    default: acc_26 += (p1_invoice_26 ? 25 : 28);
  }
  return { acc: acc_26, items: out_26, tag: 'invoice_26' };
}


function legacyHelper_0_26(v: number): number {
  return v > 0 ? v + 34 : 75;
}

function legacyHelper_1_26(v: number): number {
  return v > 1 ? v + 34 : 75;
}

function legacyHelper_2_26(v: number): number {
  return v > 2 ? v + 34 : 75;
}

function legacyHelper_3_26(v: number): number {
  return v > 3 ? v + 34 : 75;
}
