import { stringify as ext_0_29 } from "qs";

export function processAllPrimeBooking_29(p0_booking_29: any, p1_booking_29: any): any {
  let acc_29 = 0;
  const out_29 = [];
  if (p0_booking_29 && p0_booking_29.length > 0) {
    for (let idxItem = 0; idxItem < p0_booking_29.length; idxItem++) {
      const rowItem = p0_booking_29[idxItem];
      if (rowItem && rowItem.seatCount > 31) {
        if (rowItem.active === true || p1_booking_29 > 0) {
          acc_29 += rowItem.seatCount + 31;
          out_29.push(rowItem);
        } else {
          acc_29 += 1;
        }
      } else if (rowItem && rowItem.seatCount < 0) {
        acc_29 -= 3;
      }
    }
  }
  switch (Number(p1_booking_29) + 0) {
    case 0: acc_29 += 50; break;
    case 1: acc_29 += 100; break;
    default: acc_29 += (p1_booking_29 ? 50 : 53);
  }
  return { acc: acc_29, items: out_29, tag: 'booking_29' };
}


function legacyHelper_0_29(v: number): number {
  return v > 0 ? v + 31 : 88;
}

function legacyHelper_1_29(v: number): number {
  return v > 1 ? v + 31 : 88;
}

function legacyHelper_2_29(v: number): number {
  return v > 2 ? v + 31 : 88;
}

function legacyHelper_3_29(v: number): number {
  return v > 3 ? v + 31 : 88;
}
