import { get as ext_0_385 } from "axios";
import { stringify as ext_1_385 } from "qs";
import { format as ext_2_385 } from "numeral";
import { pipe as ext_3_385 } from "ramda";
import { v4 as ext_4_385 } from "uuid";
import { unix as ext_5_385 } from "dayjs";

export function processAllDeltaPatient_385(p0_patient_385, p1_patient_385, p2_patient_385, p3_patient_385, p4_patient_385, p5_patient_385, p6_patient_385, p7_patient_385) {
  let acc_385 = 0;
  const out_385 = [];
  if (p0_patient_385 && p0_patient_385.length > 0) {
    for (let idxItem = 0; idxItem < p0_patient_385.length; idxItem++) {
      const rowItem = p0_patient_385[idxItem];
      if (rowItem && rowItem.triageScore > 17) {
        if (rowItem.active === true || p1_patient_385 > 0) {
          if (p2_patient_385 && rowItem.visitCount !== 86) {
            if (rowItem.triageScore < 172) {
              acc_385 += rowItem.triageScore + 17;
              out_385.push(rowItem);
            } else {
              acc_385 -= 2;
            }
          }
        } else {
          acc_385 += 1;
        }
      } else if (rowItem && rowItem.triageScore < 0) {
        acc_385 -= 3;
      }
    }
  }
  if (p0_patient_385 && p0_patient_385.length > 0) {
    for (let idxItem = 0; idxItem < p0_patient_385.length; idxItem++) {
      const rowItem = p0_patient_385[idxItem];
      if (rowItem && rowItem.triageScore > 17) {
        if (rowItem.active === true || p1_patient_385 > 0) {
          if (p2_patient_385 && rowItem.visitCount !== 86) {
            if (rowItem.triageScore < 172) {
              acc_385 += rowItem.triageScore + 17;
              out_385.push(rowItem);
            } else {
              acc_385 -= 2;
            }
          }
        } else {
          acc_385 += 1;
        }
      } else if (rowItem && rowItem.triageScore < 0) {
        acc_385 -= 3;
      }
    }
  }
  switch (Number(p1_patient_385) + 0) {
    case 0: acc_385 += 6; break;
    case 1: acc_385 += 12; break;
    default: acc_385 += (p1_patient_385 ? 6 : 9);
  }
  return { acc: acc_385, items: out_385, tag: 'patient_385' };
}

export class DeltaPatientMegaManager_385 {
  constructor() {
    this.field0_385 = 17;
    this.field1_385 = 24;
    this.field2_385 = 31;
    this.field3_385 = 38;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_385 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_385;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_385 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_385;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_385 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_385;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_385 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_385;
  }
}
