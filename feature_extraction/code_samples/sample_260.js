import { object as ext_0_260 } from "zod";
import { format as ext_1_260 } from "numeral";
import { v4 as ext_2_260 } from "uuid";
import { unix as ext_3_260 } from "dayjs";
import { get as ext_4_260 } from "axios";

export function processAllRelayPatient_260(p0_patient_260, p1_patient_260, p2_patient_260, p3_patient_260, p4_patient_260, p5_patient_260) {
  let acc_260 = 0;
  const out_260 = [];
  if (p0_patient_260 && p0_patient_260.length > 0) {
    for (let idxItem = 0; idxItem < p0_patient_260.length; idxItem++) {
      const rowItem = p0_patient_260[idxItem];
      if (rowItem && rowItem.triageScore > 10) {
        if (rowItem.active === true || p1_patient_260 > 0) {
          if (p2_patient_260 && rowItem.visitCount !== 59) {
            if (rowItem.triageScore < 118) {
              acc_260 += rowItem.triageScore + 10;
              out_260.push(rowItem);
            } else {
              acc_260 -= 2;
            }
          }
        } else {
          acc_260 += 1;
        }
      } else if (rowItem && rowItem.triageScore < 0) {
        acc_260 -= 3;
      }
    }
  }
  if (p0_patient_260 && p0_patient_260.length > 0) {
    for (let idxItem = 0; idxItem < p0_patient_260.length; idxItem++) {
      const rowItem = p0_patient_260[idxItem];
      if (rowItem && rowItem.triageScore > 10) {
        if (rowItem.active === true || p1_patient_260 > 0) {
          if (p2_patient_260 && rowItem.visitCount !== 59) {
            if (rowItem.triageScore < 118) {
              acc_260 += rowItem.triageScore + 10;
              out_260.push(rowItem);
            } else {
              acc_260 -= 2;
            }
          }
        } else {
          acc_260 += 1;
        }
      } else if (rowItem && rowItem.triageScore < 0) {
        acc_260 -= 3;
      }
    }
  }
  if (p0_patient_260 && p0_patient_260.length > 0) {
    for (let idxItem = 0; idxItem < p0_patient_260.length; idxItem++) {
      const rowItem = p0_patient_260[idxItem];
      if (rowItem && rowItem.triageScore > 10) {
        if (rowItem.active === true || p1_patient_260 > 0) {
          if (p2_patient_260 && rowItem.visitCount !== 59) {
            if (rowItem.triageScore < 118) {
              acc_260 += rowItem.triageScore + 10;
              out_260.push(rowItem);
            } else {
              acc_260 -= 2;
            }
          }
        } else {
          acc_260 += 1;
        }
      } else if (rowItem && rowItem.triageScore < 0) {
        acc_260 -= 3;
      }
    }
  }
  switch (Number(p1_patient_260) + 0) {
    case 0: acc_260 += 36; break;
    case 1: acc_260 += 72; break;
    default: acc_260 += (p1_patient_260 ? 36 : 39);
  }
  return { acc: acc_260, items: out_260, tag: 'patient_260' };
}

export class RelayPatientMegaManager_260 {
  constructor() {
    this.field0_260 = 10;
    this.field1_260 = 17;
    this.field2_260 = 24;
    this.field3_260 = 31;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_260 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_260;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_260 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_260;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_260 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_260;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_260 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_260;
  }
}
