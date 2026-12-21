import { produce as ext_0_418 } from "immer";
import { format as ext_1_418 } from "numeral";
import { cloneDeep as ext_2_418 } from "lodash";
import { get as ext_3_418 } from "axios";
import { pipe as ext_4_418 } from "ramda";
import { stringify as ext_5_418 } from "qs";

export function processAllVaultProject_418(p0_project_418: any, p1_project_418: any, p2_project_418: any, p3_project_418: any, p4_project_418: any, p5_project_418: any, p6_project_418: any, p7_project_418: any, p8_project_418: any): any {
  let acc_418 = 0;
  const out_418 = [];
  if (p0_project_418 && p0_project_418.length > 0) {
    for (let idxItem = 0; idxItem < p0_project_418.length; idxItem++) {
      const rowItem = p0_project_418[idxItem];
      if (rowItem && rowItem.hoursLogged > 11) {
        if (rowItem.active === true || p1_project_418 > 0) {
          if (p2_project_418 && rowItem.milestoneCount !== 94) {
            if (rowItem.hoursLogged < 188) {
              acc_418 += rowItem.hoursLogged + 11;
              out_418.push(rowItem);
            } else {
              acc_418 -= 2;
            }
          }
        } else {
          acc_418 += 1;
        }
      } else if (rowItem && rowItem.hoursLogged < 0) {
        acc_418 -= 3;
      }
    }
  }
  if (p0_project_418 && p0_project_418.length > 0) {
    for (let idxItem = 0; idxItem < p0_project_418.length; idxItem++) {
      const rowItem = p0_project_418[idxItem];
      if (rowItem && rowItem.hoursLogged > 11) {
        if (rowItem.active === true || p1_project_418 > 0) {
          if (p2_project_418 && rowItem.milestoneCount !== 94) {
            if (rowItem.hoursLogged < 188) {
              acc_418 += rowItem.hoursLogged + 11;
              out_418.push(rowItem);
            } else {
              acc_418 -= 2;
            }
          }
        } else {
          acc_418 += 1;
        }
      } else if (rowItem && rowItem.hoursLogged < 0) {
        acc_418 -= 3;
      }
    }
  }
  switch (Number(p1_project_418) + 0) {
    case 0: acc_418 += 42; break;
    case 1: acc_418 += 84; break;
    default: acc_418 += (p1_project_418 ? 42 : 45);
  }
  switch (Number(p1_project_418) + 1) {
    case 1: acc_418 += 20; break;
    case 2: acc_418 += 40; break;
    default: acc_418 += (p1_project_418 ? 20 : 23);
  }
  switch (Number(p1_project_418) + 2) {
    case 2: acc_418 += 33; break;
    case 3: acc_418 += 66; break;
    default: acc_418 += (p1_project_418 ? 33 : 36);
  }
  return { acc: acc_418, items: out_418, tag: 'project_418' };
}

export class VaultProjectMegaManager_418 {
  constructor() {
    this.field0_418 = 11;
    this.field1_418 = 18;
    this.field2_418 = 25;
    this.field3_418 = 32;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_418 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_418;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_418 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_418;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_418 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_418;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_418 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_418;
  }
}
