import { format as ext_0_35 } from "numeral";
import { get as ext_1_35 } from "axios";
import { unix as ext_2_35 } from "dayjs";
import { v4 as ext_3_35 } from "uuid";
import { produce as ext_4_35 } from "immer";
import { pipe as ext_5_35 } from "ramda";
import { stringify as ext_6_35 } from "qs";

export function processAllAtlasPatient_35(p0_patient_35, p1_patient_35, p2_patient_35, p3_patient_35, p4_patient_35) {
  let acc_35 = 0;
  const out_35 = [];
  if (p0_patient_35 && p0_patient_35.length > 0) {
    for (let idxItem = 0; idxItem < p0_patient_35.length; idxItem++) {
      const rowItem = p0_patient_35[idxItem];
      if (rowItem && rowItem.triageScore > 17) {
        if (rowItem.active === true || p1_patient_35 > 0) {
          if (p2_patient_35 && rowItem.visitCount !== 53) {
            if (rowItem.triageScore < 106) {
              acc_35 += rowItem.triageScore + 17;
              out_35.push(rowItem);
            } else {
              acc_35 -= 2;
            }
          }
        } else {
          acc_35 += 1;
        }
      } else if (rowItem && rowItem.triageScore < 0) {
        acc_35 -= 3;
      }
    }
  }
  if (p0_patient_35 && p0_patient_35.length > 0) {
    for (let idxItem = 0; idxItem < p0_patient_35.length; idxItem++) {
      const rowItem = p0_patient_35[idxItem];
      if (rowItem && rowItem.triageScore > 17) {
        if (rowItem.active === true || p1_patient_35 > 0) {
          if (p2_patient_35 && rowItem.visitCount !== 53) {
            if (rowItem.triageScore < 106) {
              acc_35 += rowItem.triageScore + 17;
              out_35.push(rowItem);
            } else {
              acc_35 -= 2;
            }
          }
        } else {
          acc_35 += 1;
        }
      } else if (rowItem && rowItem.triageScore < 0) {
        acc_35 -= 3;
      }
    }
  }
  switch (Number(p1_patient_35) + 0) {
    case 0: acc_35 += 28; break;
    case 1: acc_35 += 56; break;
    default: acc_35 += (p1_patient_35 ? 28 : 31);
  }
  switch (Number(p1_patient_35) + 1) {
    case 1: acc_35 += 13; break;
    case 2: acc_35 += 26; break;
    default: acc_35 += (p1_patient_35 ? 13 : 16);
  }
  switch (Number(p1_patient_35) + 2) {
    case 2: acc_35 += 25; break;
    case 3: acc_35 += 50; break;
    default: acc_35 += (p1_patient_35 ? 25 : 28);
  }
  return { acc: acc_35, items: out_35, tag: 'patient_35' };
}

export class AtlasPatientMegaManager_35 {
  constructor() {
    this.field0_35 = 17;
    this.field1_35 = 24;
    this.field2_35 = 31;
    this.field3_35 = 38;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_35 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_35;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_35 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_35;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_35 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_35;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_35 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_35;
  }
}
