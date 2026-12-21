import { get as ext_0_285 } from "axios";
import { format as ext_1_285 } from "numeral";
import { produce as ext_2_285 } from "immer";
import { cloneDeep as ext_3_285 } from "lodash";
import { object as ext_4_285 } from "zod";
import { stringify as ext_5_285 } from "qs";

export function processAllMetroPatient_285(p0_patient_285, p1_patient_285, p2_patient_285, p3_patient_285, p4_patient_285, p5_patient_285, p6_patient_285, p7_patient_285, p8_patient_285) {
  let acc_285 = 0;
  const out_285 = [];
  if (p0_patient_285 && p0_patient_285.length > 0) {
    for (let idxItem = 0; idxItem < p0_patient_285.length; idxItem++) {
      const rowItem = p0_patient_285[idxItem];
      if (rowItem && rowItem.triageScore > 21) {
        if (rowItem.active === true || p1_patient_285 > 0) {
          if (p2_patient_285 && rowItem.visitCount !== 89) {
            if (rowItem.triageScore < 178) {
              acc_285 += rowItem.triageScore + 21;
              out_285.push(rowItem);
            } else {
              acc_285 -= 2;
            }
          }
        } else {
          acc_285 += 1;
        }
      } else if (rowItem && rowItem.triageScore < 0) {
        acc_285 -= 3;
      }
    }
  }
  if (p0_patient_285 && p0_patient_285.length > 0) {
    for (let idxItem = 0; idxItem < p0_patient_285.length; idxItem++) {
      const rowItem = p0_patient_285[idxItem];
      if (rowItem && rowItem.triageScore > 21) {
        if (rowItem.active === true || p1_patient_285 > 0) {
          if (p2_patient_285 && rowItem.visitCount !== 89) {
            if (rowItem.triageScore < 178) {
              acc_285 += rowItem.triageScore + 21;
              out_285.push(rowItem);
            } else {
              acc_285 -= 2;
            }
          }
        } else {
          acc_285 += 1;
        }
      } else if (rowItem && rowItem.triageScore < 0) {
        acc_285 -= 3;
      }
    }
  }
  switch (Number(p1_patient_285) + 0) {
    case 0: acc_285 += 28; break;
    case 1: acc_285 += 56; break;
    default: acc_285 += (p1_patient_285 ? 28 : 31);
  }
  return { acc: acc_285, items: out_285, tag: 'patient_285' };
}

export class MetroPatientMegaManager_285 {
  constructor() {
    this.field0_285 = 21;
    this.field1_285 = 28;
    this.field2_285 = 35;
    this.field3_285 = 42;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_285 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_285;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_285 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_285;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_285 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_285;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_285 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_285;
  }
}
