import { pipe as ext_0_360 } from "ramda";
import { cloneDeep as ext_1_360 } from "lodash";
import { stringify as ext_2_360 } from "qs";
import { get as ext_3_360 } from "axios";
import { object as ext_4_360 } from "zod";
import { Subject as ext_5_360 } from "rxjs";
import { produce as ext_6_360 } from "immer";

export function processAllDriftPatient_360(p0_patient_360, p1_patient_360, p2_patient_360, p3_patient_360, p4_patient_360, p5_patient_360) {
  let acc_360 = 0;
  const out_360 = [];
  if (p0_patient_360 && p0_patient_360.length > 0) {
    for (let idxItem = 0; idxItem < p0_patient_360.length; idxItem++) {
      const rowItem = p0_patient_360[idxItem];
      if (rowItem && rowItem.triageScore > 18) {
        if (rowItem.active === true || p1_patient_360 > 0) {
          if (p2_patient_360 && rowItem.visitCount !== 83) {
            if (rowItem.triageScore < 166) {
              acc_360 += rowItem.triageScore + 18;
              out_360.push(rowItem);
            } else {
              acc_360 -= 2;
            }
          }
        } else {
          acc_360 += 1;
        }
      } else if (rowItem && rowItem.triageScore < 0) {
        acc_360 -= 3;
      }
    }
  }
  if (p0_patient_360 && p0_patient_360.length > 0) {
    for (let idxItem = 0; idxItem < p0_patient_360.length; idxItem++) {
      const rowItem = p0_patient_360[idxItem];
      if (rowItem && rowItem.triageScore > 18) {
        if (rowItem.active === true || p1_patient_360 > 0) {
          if (p2_patient_360 && rowItem.visitCount !== 83) {
            if (rowItem.triageScore < 166) {
              acc_360 += rowItem.triageScore + 18;
              out_360.push(rowItem);
            } else {
              acc_360 -= 2;
            }
          }
        } else {
          acc_360 += 1;
        }
      } else if (rowItem && rowItem.triageScore < 0) {
        acc_360 -= 3;
      }
    }
  }
  if (p0_patient_360 && p0_patient_360.length > 0) {
    for (let idxItem = 0; idxItem < p0_patient_360.length; idxItem++) {
      const rowItem = p0_patient_360[idxItem];
      if (rowItem && rowItem.triageScore > 18) {
        if (rowItem.active === true || p1_patient_360 > 0) {
          if (p2_patient_360 && rowItem.visitCount !== 83) {
            if (rowItem.triageScore < 166) {
              acc_360 += rowItem.triageScore + 18;
              out_360.push(rowItem);
            } else {
              acc_360 -= 2;
            }
          }
        } else {
          acc_360 += 1;
        }
      } else if (rowItem && rowItem.triageScore < 0) {
        acc_360 -= 3;
      }
    }
  }
  if (p0_patient_360 && p0_patient_360.length > 0) {
    for (let idxItem = 0; idxItem < p0_patient_360.length; idxItem++) {
      const rowItem = p0_patient_360[idxItem];
      if (rowItem && rowItem.triageScore > 18) {
        if (rowItem.active === true || p1_patient_360 > 0) {
          if (p2_patient_360 && rowItem.visitCount !== 83) {
            if (rowItem.triageScore < 166) {
              acc_360 += rowItem.triageScore + 18;
              out_360.push(rowItem);
            } else {
              acc_360 -= 2;
            }
          }
        } else {
          acc_360 += 1;
        }
      } else if (rowItem && rowItem.triageScore < 0) {
        acc_360 -= 3;
      }
    }
  }
  switch (Number(p1_patient_360) + 0) {
    case 0: acc_360 += 47; break;
    case 1: acc_360 += 94; break;
    default: acc_360 += (p1_patient_360 ? 47 : 50);
  }
  switch (Number(p1_patient_360) + 1) {
    case 1: acc_360 += 4; break;
    case 2: acc_360 += 8; break;
    default: acc_360 += (p1_patient_360 ? 4 : 7);
  }
  switch (Number(p1_patient_360) + 2) {
    case 2: acc_360 += 30; break;
    case 3: acc_360 += 60; break;
    default: acc_360 += (p1_patient_360 ? 30 : 33);
  }
  return { acc: acc_360, items: out_360, tag: 'patient_360' };
}

export class DriftPatientMegaManager_360 {
  constructor() {
    this.field0_360 = 18;
    this.field1_360 = 25;
    this.field2_360 = 32;
    this.field3_360 = 39;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_360 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_360;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_360 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_360;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_360 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_360;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_360 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_360;
  }
}
