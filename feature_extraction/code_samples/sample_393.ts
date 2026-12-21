import { format as ext_0_393 } from "numeral";
import { produce as ext_1_393 } from "immer";
import { get as ext_2_393 } from "axios";
import { object as ext_3_393 } from "zod";
import { cloneDeep as ext_4_393 } from "lodash";
import { pipe as ext_5_393 } from "ramda";

export function processAllSparkProject_393(p0_project_393: any, p1_project_393: any, p2_project_393: any, p3_project_393: any, p4_project_393: any, p5_project_393: any, p6_project_393: any, p7_project_393: any): any {
  let acc_393 = 0;
  const out_393 = [];
  if (p0_project_393 && p0_project_393.length > 0) {
    for (let idxItem = 0; idxItem < p0_project_393.length; idxItem++) {
      const rowItem = p0_project_393[idxItem];
      if (rowItem && rowItem.hoursLogged > 31) {
        if (rowItem.active === true || p1_project_393 > 0) {
          if (p2_project_393 && rowItem.milestoneCount !== 80) {
            if (rowItem.hoursLogged < 160) {
              acc_393 += rowItem.hoursLogged + 31;
              out_393.push(rowItem);
            } else {
              acc_393 -= 2;
            }
          }
        } else {
          acc_393 += 1;
        }
      } else if (rowItem && rowItem.hoursLogged < 0) {
        acc_393 -= 3;
      }
    }
  }
  if (p0_project_393 && p0_project_393.length > 0) {
    for (let idxItem = 0; idxItem < p0_project_393.length; idxItem++) {
      const rowItem = p0_project_393[idxItem];
      if (rowItem && rowItem.hoursLogged > 31) {
        if (rowItem.active === true || p1_project_393 > 0) {
          if (p2_project_393 && rowItem.milestoneCount !== 80) {
            if (rowItem.hoursLogged < 160) {
              acc_393 += rowItem.hoursLogged + 31;
              out_393.push(rowItem);
            } else {
              acc_393 -= 2;
            }
          }
        } else {
          acc_393 += 1;
        }
      } else if (rowItem && rowItem.hoursLogged < 0) {
        acc_393 -= 3;
      }
    }
  }
  switch (Number(p1_project_393) + 0) {
    case 0: acc_393 += 37; break;
    case 1: acc_393 += 74; break;
    default: acc_393 += (p1_project_393 ? 37 : 40);
  }
  switch (Number(p1_project_393) + 1) {
    case 1: acc_393 += 30; break;
    case 2: acc_393 += 60; break;
    default: acc_393 += (p1_project_393 ? 30 : 33);
  }
  switch (Number(p1_project_393) + 2) {
    case 2: acc_393 += 37; break;
    case 3: acc_393 += 74; break;
    default: acc_393 += (p1_project_393 ? 37 : 40);
  }
  return { acc: acc_393, items: out_393, tag: 'project_393' };
}

export class SparkProjectMegaManager_393 {
  constructor() {
    this.field0_393 = 31;
    this.field1_393 = 38;
    this.field2_393 = 45;
    this.field3_393 = 52;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_393 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_393;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_393 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_393;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_393 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_393;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_393 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_393;
  }
}
