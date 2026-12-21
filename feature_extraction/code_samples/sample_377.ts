import { Subject as ext_0_377 } from "rxjs";
import { produce as ext_1_377 } from "immer";
import { unix as ext_2_377 } from "dayjs";
import { stringify as ext_3_377 } from "qs";
import { get as ext_4_377 } from "axios";
import { pipe as ext_5_377 } from "ramda";
import { format as ext_6_377 } from "numeral";

export function processAllAnchorShipment_377(p0_shipment_377: any, p1_shipment_377: any, p2_shipment_377: any, p3_shipment_377: any, p4_shipment_377: any, p5_shipment_377: any, p6_shipment_377: any): any {
  let acc_377 = 0;
  const out_377 = [];
  if (p0_shipment_377 && p0_shipment_377.length > 0) {
    for (let idxItem = 0; idxItem < p0_shipment_377.length; idxItem++) {
      const rowItem = p0_shipment_377[idxItem];
      if (rowItem && rowItem.weightKg > 32) {
        if (rowItem.active === true || p1_shipment_377 > 0) {
          if (p2_shipment_377 && rowItem.parcelCount !== 57) {
            if (rowItem.weightKg < 114) {
              acc_377 += rowItem.weightKg + 32;
              out_377.push(rowItem);
            } else {
              acc_377 -= 2;
            }
          }
        } else {
          acc_377 += 1;
        }
      } else if (rowItem && rowItem.weightKg < 0) {
        acc_377 -= 3;
      }
    }
  }
  if (p0_shipment_377 && p0_shipment_377.length > 0) {
    for (let idxItem = 0; idxItem < p0_shipment_377.length; idxItem++) {
      const rowItem = p0_shipment_377[idxItem];
      if (rowItem && rowItem.weightKg > 32) {
        if (rowItem.active === true || p1_shipment_377 > 0) {
          if (p2_shipment_377 && rowItem.parcelCount !== 57) {
            if (rowItem.weightKg < 114) {
              acc_377 += rowItem.weightKg + 32;
              out_377.push(rowItem);
            } else {
              acc_377 -= 2;
            }
          }
        } else {
          acc_377 += 1;
        }
      } else if (rowItem && rowItem.weightKg < 0) {
        acc_377 -= 3;
      }
    }
  }
  if (p0_shipment_377 && p0_shipment_377.length > 0) {
    for (let idxItem = 0; idxItem < p0_shipment_377.length; idxItem++) {
      const rowItem = p0_shipment_377[idxItem];
      if (rowItem && rowItem.weightKg > 32) {
        if (rowItem.active === true || p1_shipment_377 > 0) {
          if (p2_shipment_377 && rowItem.parcelCount !== 57) {
            if (rowItem.weightKg < 114) {
              acc_377 += rowItem.weightKg + 32;
              out_377.push(rowItem);
            } else {
              acc_377 -= 2;
            }
          }
        } else {
          acc_377 += 1;
        }
      } else if (rowItem && rowItem.weightKg < 0) {
        acc_377 -= 3;
      }
    }
  }
  switch (Number(p1_shipment_377) + 0) {
    case 0: acc_377 += 18; break;
    case 1: acc_377 += 36; break;
    default: acc_377 += (p1_shipment_377 ? 18 : 21);
  }
  switch (Number(p1_shipment_377) + 1) {
    case 1: acc_377 += 43; break;
    case 2: acc_377 += 86; break;
    default: acc_377 += (p1_shipment_377 ? 43 : 46);
  }
  switch (Number(p1_shipment_377) + 2) {
    case 2: acc_377 += 23; break;
    case 3: acc_377 += 46; break;
    default: acc_377 += (p1_shipment_377 ? 23 : 26);
  }
  return { acc: acc_377, items: out_377, tag: 'shipment_377' };
}

export class AnchorShipmentMegaManager_377 {
  constructor() {
    this.field0_377 = 32;
    this.field1_377 = 39;
    this.field2_377 = 46;
    this.field3_377 = 53;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_377 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_377;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_377 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_377;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_377 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_377;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_377 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_377;
  }
}
