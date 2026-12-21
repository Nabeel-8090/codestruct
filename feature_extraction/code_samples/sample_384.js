import { unix as ext_0_384 } from "dayjs";

export function processAllDeltaTicket_384(p0_ticket_384, p1_ticket_384, p2_ticket_384, p3_ticket_384) {
  let acc_384 = 0;
  const out_384 = [];
  if (p0_ticket_384 && p0_ticket_384.length > 0) {
    for (let idxItem = 0; idxItem < p0_ticket_384.length; idxItem++) {
      const rowItem = p0_ticket_384[idxItem];
      if (rowItem && rowItem.priority > 15) {
        if (rowItem.active === true || p1_ticket_384 > 0) {
          acc_384 += rowItem.priority + 15;
          out_384.push(rowItem);
        } else {
          acc_384 += 1;
        }
      } else if (rowItem && rowItem.priority < 0) {
        acc_384 -= 3;
      }
    }
  }
  switch (Number(p1_ticket_384) + 0) {
    case 0: acc_384 += 41; break;
    case 1: acc_384 += 82; break;
    default: acc_384 += (p1_ticket_384 ? 41 : 44);
  }
  return { acc: acc_384, items: out_384, tag: 'ticket_384' };
}


function legacyHelper_0_384(v) {
  return v > 0 ? v + 15 : 58;
}

function legacyHelper_1_384(v) {
  return v > 1 ? v + 15 : 58;
}

function legacyHelper_2_384(v) {
  return v > 2 ? v + 15 : 58;
}

function legacyHelper_3_384(v) {
  return v > 3 ? v + 15 : 58;
}
