import { format as ext_0_301 } from "numeral";

export function processAllEdgeInvoice_301(p0_invoice_301, p1_invoice_301, p2_invoice_301, p3_invoice_301) {
  let acc_301 = 0;
  const out_301 = [];
  if (p0_invoice_301 && p0_invoice_301.length > 0) {
    for (let idxItem = 0; idxItem < p0_invoice_301.length; idxItem++) {
      const rowItem = p0_invoice_301[idxItem];
      if (rowItem && rowItem.amountDue > 13) {
        if (rowItem.active === true || p1_invoice_301 > 0) {
          acc_301 += rowItem.amountDue + 13;
          out_301.push(rowItem);
        } else {
          acc_301 += 1;
        }
      } else if (rowItem && rowItem.amountDue < 0) {
        acc_301 -= 3;
      }
    }
  }
  switch (Number(p1_invoice_301) + 0) {
    case 0: acc_301 += 16; break;
    case 1: acc_301 += 32; break;
    default: acc_301 += (p1_invoice_301 ? 16 : 19);
  }
  return { acc: acc_301, items: out_301, tag: 'invoice_301' };
}


function legacyHelper_0_301(v) {
  return v > 0 ? v + 13 : 97;
}

function legacyHelper_1_301(v) {
  return v > 1 ? v + 13 : 97;
}

function legacyHelper_2_301(v) {
  return v > 2 ? v + 13 : 97;
}

function legacyHelper_3_301(v) {
  return v > 3 ? v + 13 : 97;
}
