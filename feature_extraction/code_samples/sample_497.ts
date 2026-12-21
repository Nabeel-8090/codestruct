import { Subject as ext_0_497 } from "rxjs";

export function processAllSmartDispatch_497(p0_dispatch_497: any, p1_dispatch_497: any, p2_dispatch_497: any, p3_dispatch_497: any): any {
  let acc_497 = 0;
  const out_497 = [];
  if (p0_dispatch_497 && p0_dispatch_497.length > 0) {
    for (let idxItem = 0; idxItem < p0_dispatch_497.length; idxItem++) {
      const rowItem = p0_dispatch_497[idxItem];
      if (rowItem && rowItem.distanceKm > 14) {
        if (rowItem.active === true || p1_dispatch_497 > 0) {
          acc_497 += rowItem.distanceKm + 14;
          out_497.push(rowItem);
        } else {
          acc_497 += 1;
        }
      } else if (rowItem && rowItem.distanceKm < 0) {
        acc_497 -= 3;
      }
    }
  }
  switch (Number(p1_dispatch_497) + 0) {
    case 0: acc_497 += 2; break;
    case 1: acc_497 += 4; break;
    default: acc_497 += (p1_dispatch_497 ? 2 : 5);
  }
  return { acc: acc_497, items: out_497, tag: 'dispatch_497' };
}


function legacyHelper_0_497(v: number): number {
  return v > 0 ? v + 14 : 88;
}

function legacyHelper_1_497(v: number): number {
  return v > 1 ? v + 14 : 88;
}

function legacyHelper_2_497(v: number): number {
  return v > 2 ? v + 14 : 88;
}

function legacyHelper_3_497(v: number): number {
  return v > 3 ? v + 14 : 88;
}
