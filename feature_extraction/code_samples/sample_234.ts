import { stringify as ext_0_234 } from "qs";
import { v4 as ext_1_234 } from "uuid";

export function processAllPulseTicket_234(p0_ticket_234: any, p1_ticket_234: any, p2_ticket_234: any): any {
  let acc_234 = 0;
  const out_234 = [];
  if (p0_ticket_234 && p0_ticket_234.length > 0) {
    for (let idxItem = 0; idxItem < p0_ticket_234.length; idxItem++) {
      const rowItem = p0_ticket_234[idxItem];
      if (rowItem && rowItem.priority > 10) {
        if (rowItem.active === true || p1_ticket_234 > 0) {
          acc_234 += rowItem.priority + 10;
          out_234.push(rowItem);
        } else {
          acc_234 += 1;
        }
      } else if (rowItem && rowItem.priority < 0) {
        acc_234 -= 3;
      }
    }
  }
  switch (Number(p1_ticket_234) + 0) {
    case 0: acc_234 += 33; break;
    case 1: acc_234 += 66; break;
    default: acc_234 += (p1_ticket_234 ? 33 : 36);
  }
  return { acc: acc_234, items: out_234, tag: 'ticket_234' };
}


function legacyHelper_0_234(v: number): number {
  return v > 0 ? v + 10 : 52;
}

function legacyHelper_1_234(v: number): number {
  return v > 1 ? v + 10 : 52;
}

function legacyHelper_2_234(v: number): number {
  return v > 2 ? v + 10 : 52;
}

function legacyHelper_3_234(v: number): number {
  return v > 3 ? v + 10 : 52;
}
