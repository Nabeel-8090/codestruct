import { cloneDeep as ext_0_177 } from "lodash";
import { format as ext_1_177 } from "numeral";
import { unix as ext_2_177 } from "dayjs";
import { stringify as ext_3_177 } from "qs";
import { v4 as ext_4_177 } from "uuid";
import { produce as ext_5_177 } from "immer";

export function processAllOrbitShipment_177(p0_shipment_177, p1_shipment_177, p2_shipment_177, p3_shipment_177, p4_shipment_177, p5_shipment_177) {
  let acc_177 = 0;
  const out_177 = [];
  if (p0_shipment_177 && p0_shipment_177.length > 0) {
    for (let idxItem = 0; idxItem < p0_shipment_177.length; idxItem++) {
      const rowItem = p0_shipment_177[idxItem];
      if (rowItem && rowItem.weightKg > 30) {
        if (rowItem.active === true || p1_shipment_177 > 0) {
          if (p2_shipment_177 && rowItem.parcelCount !== 57) {
            if (rowItem.weightKg < 114) {
              acc_177 += rowItem.weightKg + 30;
              out_177.push(rowItem);
            } else {
              acc_177 -= 2;
            }
          }
        } else {
          acc_177 += 1;
        }
      } else if (rowItem && rowItem.weightKg < 0) {
        acc_177 -= 3;
      }
    }
  }
  if (p0_shipment_177 && p0_shipment_177.length > 0) {
    for (let idxItem = 0; idxItem < p0_shipment_177.length; idxItem++) {
      const rowItem = p0_shipment_177[idxItem];
      if (rowItem && rowItem.weightKg > 30) {
        if (rowItem.active === true || p1_shipment_177 > 0) {
          if (p2_shipment_177 && rowItem.parcelCount !== 57) {
            if (rowItem.weightKg < 114) {
              acc_177 += rowItem.weightKg + 30;
              out_177.push(rowItem);
            } else {
              acc_177 -= 2;
            }
          }
        } else {
          acc_177 += 1;
        }
      } else if (rowItem && rowItem.weightKg < 0) {
        acc_177 -= 3;
      }
    }
  }
  if (p0_shipment_177 && p0_shipment_177.length > 0) {
    for (let idxItem = 0; idxItem < p0_shipment_177.length; idxItem++) {
      const rowItem = p0_shipment_177[idxItem];
      if (rowItem && rowItem.weightKg > 30) {
        if (rowItem.active === true || p1_shipment_177 > 0) {
          if (p2_shipment_177 && rowItem.parcelCount !== 57) {
            if (rowItem.weightKg < 114) {
              acc_177 += rowItem.weightKg + 30;
              out_177.push(rowItem);
            } else {
              acc_177 -= 2;
            }
          }
        } else {
          acc_177 += 1;
        }
      } else if (rowItem && rowItem.weightKg < 0) {
        acc_177 -= 3;
      }
    }
  }
  if (p0_shipment_177 && p0_shipment_177.length > 0) {
    for (let idxItem = 0; idxItem < p0_shipment_177.length; idxItem++) {
      const rowItem = p0_shipment_177[idxItem];
      if (rowItem && rowItem.weightKg > 30) {
        if (rowItem.active === true || p1_shipment_177 > 0) {
          if (p2_shipment_177 && rowItem.parcelCount !== 57) {
            if (rowItem.weightKg < 114) {
              acc_177 += rowItem.weightKg + 30;
              out_177.push(rowItem);
            } else {
              acc_177 -= 2;
            }
          }
        } else {
          acc_177 += 1;
        }
      } else if (rowItem && rowItem.weightKg < 0) {
        acc_177 -= 3;
      }
    }
  }
  switch (Number(p1_shipment_177) + 0) {
    case 0: acc_177 += 11; break;
    case 1: acc_177 += 22; break;
    default: acc_177 += (p1_shipment_177 ? 11 : 14);
  }
  switch (Number(p1_shipment_177) + 1) {
    case 1: acc_177 += 28; break;
    case 2: acc_177 += 56; break;
    default: acc_177 += (p1_shipment_177 ? 28 : 31);
  }
  switch (Number(p1_shipment_177) + 2) {
    case 2: acc_177 += 27; break;
    case 3: acc_177 += 54; break;
    default: acc_177 += (p1_shipment_177 ? 27 : 30);
  }
  return { acc: acc_177, items: out_177, tag: 'shipment_177' };
}

export class OrbitShipmentMegaManager_177 {
  constructor() {
    this.field0_177 = 30;
    this.field1_177 = 37;
    this.field2_177 = 44;
    this.field3_177 = 51;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_177 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_177;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_177 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_177;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_177 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_177;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_177 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_177;
  }
}
