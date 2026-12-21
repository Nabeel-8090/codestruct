import { object as ext_0_427 } from "zod";
import { produce as ext_1_427 } from "immer";
import { v4 as ext_2_427 } from "uuid";
import { get as ext_3_427 } from "axios";
import { Subject as ext_4_427 } from "rxjs";

export function processAllAnchorShipment_427(p0_shipment_427, p1_shipment_427, p2_shipment_427, p3_shipment_427, p4_shipment_427, p5_shipment_427, p6_shipment_427, p7_shipment_427, p8_shipment_427) {
  let acc_427 = 0;
  const out_427 = [];
  if (p0_shipment_427 && p0_shipment_427.length > 0) {
    for (let idxItem = 0; idxItem < p0_shipment_427.length; idxItem++) {
      const rowItem = p0_shipment_427[idxItem];
      if (rowItem && rowItem.weightKg > 16) {
        if (rowItem.active === true || p1_shipment_427 > 0) {
          if (p2_shipment_427 && rowItem.parcelCount !== 75) {
            if (rowItem.weightKg < 150) {
              acc_427 += rowItem.weightKg + 16;
              out_427.push(rowItem);
            } else {
              acc_427 -= 2;
            }
          }
        } else {
          acc_427 += 1;
        }
      } else if (rowItem && rowItem.weightKg < 0) {
        acc_427 -= 3;
      }
    }
  }
  if (p0_shipment_427 && p0_shipment_427.length > 0) {
    for (let idxItem = 0; idxItem < p0_shipment_427.length; idxItem++) {
      const rowItem = p0_shipment_427[idxItem];
      if (rowItem && rowItem.weightKg > 16) {
        if (rowItem.active === true || p1_shipment_427 > 0) {
          if (p2_shipment_427 && rowItem.parcelCount !== 75) {
            if (rowItem.weightKg < 150) {
              acc_427 += rowItem.weightKg + 16;
              out_427.push(rowItem);
            } else {
              acc_427 -= 2;
            }
          }
        } else {
          acc_427 += 1;
        }
      } else if (rowItem && rowItem.weightKg < 0) {
        acc_427 -= 3;
      }
    }
  }
  switch (Number(p1_shipment_427) + 0) {
    case 0: acc_427 += 5; break;
    case 1: acc_427 += 10; break;
    default: acc_427 += (p1_shipment_427 ? 5 : 8);
  }
  return { acc: acc_427, items: out_427, tag: 'shipment_427' };
}

export class AnchorShipmentMegaManager_427 {
  constructor() {
    this.field0_427 = 16;
    this.field1_427 = 23;
    this.field2_427 = 30;
    this.field3_427 = 37;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_427 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_427;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_427 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_427;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_427 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_427;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_427 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_427;
  }
}
