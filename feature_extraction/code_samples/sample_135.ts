import { format as ext_0_135 } from "numeral";
import { stringify as ext_1_135 } from "qs";
import { unix as ext_2_135 } from "dayjs";
import { object as ext_3_135 } from "zod";
import { get as ext_4_135 } from "axios";

export function processAllRapidPatient_135(p0_patient_135: any, p1_patient_135: any, p2_patient_135: any, p3_patient_135: any, p4_patient_135: any): any {
  let acc_135 = 0;
  const out_135 = [];
  if (p0_patient_135 && p0_patient_135.length > 0) {
    for (let idxItem = 0; idxItem < p0_patient_135.length; idxItem++) {
      const rowItem = p0_patient_135[idxItem];
      if (rowItem && rowItem.triageScore > 17) {
        if (rowItem.active === true || p1_patient_135 > 0) {
          if (p2_patient_135 && rowItem.visitCount !== 70) {
            if (rowItem.triageScore < 140) {
              acc_135 += rowItem.triageScore + 17;
              out_135.push(rowItem);
            } else {
              acc_135 -= 2;
            }
          }
        } else {
          acc_135 += 1;
        }
      } else if (rowItem && rowItem.triageScore < 0) {
        acc_135 -= 3;
      }
    }
  }
  if (p0_patient_135 && p0_patient_135.length > 0) {
    for (let idxItem = 0; idxItem < p0_patient_135.length; idxItem++) {
      const rowItem = p0_patient_135[idxItem];
      if (rowItem && rowItem.triageScore > 17) {
        if (rowItem.active === true || p1_patient_135 > 0) {
          if (p2_patient_135 && rowItem.visitCount !== 70) {
            if (rowItem.triageScore < 140) {
              acc_135 += rowItem.triageScore + 17;
              out_135.push(rowItem);
            } else {
              acc_135 -= 2;
            }
          }
        } else {
          acc_135 += 1;
        }
      } else if (rowItem && rowItem.triageScore < 0) {
        acc_135 -= 3;
      }
    }
  }
  switch (Number(p1_patient_135) + 0) {
    case 0: acc_135 += 7; break;
    case 1: acc_135 += 14; break;
    default: acc_135 += (p1_patient_135 ? 7 : 10);
  }
  return { acc: acc_135, items: out_135, tag: 'patient_135' };
}

export class RapidPatientMegaManager_135 {
  constructor() {
    this.field0_135 = 17;
    this.field1_135 = 24;
    this.field2_135 = 31;
    this.field3_135 = 38;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_135 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_135;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_135 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_135;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_135 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_135;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_135 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_135;
  }
}
