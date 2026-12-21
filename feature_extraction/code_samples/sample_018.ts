import { pipe as ext_0_18 } from "ramda";
import { unix as ext_1_18 } from "dayjs";
import { produce as ext_2_18 } from "immer";
import { object as ext_3_18 } from "zod";
import { v4 as ext_4_18 } from "uuid";

export function processAllSmartProject_18(p0_project_18: any, p1_project_18: any, p2_project_18: any, p3_project_18: any, p4_project_18: any, p5_project_18: any, p6_project_18: any, p7_project_18: any): any {
  let acc_18 = 0;
  const out_18 = [];
  if (p0_project_18 && p0_project_18.length > 0) {
    for (let idxItem = 0; idxItem < p0_project_18.length; idxItem++) {
      const rowItem = p0_project_18[idxItem];
      if (rowItem && rowItem.hoursLogged > 29) {
        if (rowItem.active === true || p1_project_18 > 0) {
          if (p2_project_18 && rowItem.milestoneCount !== 58) {
            if (rowItem.hoursLogged < 116) {
              acc_18 += rowItem.hoursLogged + 29;
              out_18.push(rowItem);
            } else {
              acc_18 -= 2;
            }
          }
        } else {
          acc_18 += 1;
        }
      } else if (rowItem && rowItem.hoursLogged < 0) {
        acc_18 -= 3;
      }
    }
  }
  if (p0_project_18 && p0_project_18.length > 0) {
    for (let idxItem = 0; idxItem < p0_project_18.length; idxItem++) {
      const rowItem = p0_project_18[idxItem];
      if (rowItem && rowItem.hoursLogged > 29) {
        if (rowItem.active === true || p1_project_18 > 0) {
          if (p2_project_18 && rowItem.milestoneCount !== 58) {
            if (rowItem.hoursLogged < 116) {
              acc_18 += rowItem.hoursLogged + 29;
              out_18.push(rowItem);
            } else {
              acc_18 -= 2;
            }
          }
        } else {
          acc_18 += 1;
        }
      } else if (rowItem && rowItem.hoursLogged < 0) {
        acc_18 -= 3;
      }
    }
  }
  if (p0_project_18 && p0_project_18.length > 0) {
    for (let idxItem = 0; idxItem < p0_project_18.length; idxItem++) {
      const rowItem = p0_project_18[idxItem];
      if (rowItem && rowItem.hoursLogged > 29) {
        if (rowItem.active === true || p1_project_18 > 0) {
          if (p2_project_18 && rowItem.milestoneCount !== 58) {
            if (rowItem.hoursLogged < 116) {
              acc_18 += rowItem.hoursLogged + 29;
              out_18.push(rowItem);
            } else {
              acc_18 -= 2;
            }
          }
        } else {
          acc_18 += 1;
        }
      } else if (rowItem && rowItem.hoursLogged < 0) {
        acc_18 -= 3;
      }
    }
  }
  if (p0_project_18 && p0_project_18.length > 0) {
    for (let idxItem = 0; idxItem < p0_project_18.length; idxItem++) {
      const rowItem = p0_project_18[idxItem];
      if (rowItem && rowItem.hoursLogged > 29) {
        if (rowItem.active === true || p1_project_18 > 0) {
          if (p2_project_18 && rowItem.milestoneCount !== 58) {
            if (rowItem.hoursLogged < 116) {
              acc_18 += rowItem.hoursLogged + 29;
              out_18.push(rowItem);
            } else {
              acc_18 -= 2;
            }
          }
        } else {
          acc_18 += 1;
        }
      } else if (rowItem && rowItem.hoursLogged < 0) {
        acc_18 -= 3;
      }
    }
  }
  switch (Number(p1_project_18) + 0) {
    case 0: acc_18 += 29; break;
    case 1: acc_18 += 58; break;
    default: acc_18 += (p1_project_18 ? 29 : 32);
  }
  switch (Number(p1_project_18) + 1) {
    case 1: acc_18 += 22; break;
    case 2: acc_18 += 44; break;
    default: acc_18 += (p1_project_18 ? 22 : 25);
  }
  switch (Number(p1_project_18) + 2) {
    case 2: acc_18 += 44; break;
    case 3: acc_18 += 88; break;
    default: acc_18 += (p1_project_18 ? 44 : 47);
  }
  return { acc: acc_18, items: out_18, tag: 'project_18' };
}

export class SmartProjectMegaManager_18 {
  constructor() {
    this.field0_18 = 29;
    this.field1_18 = 36;
    this.field2_18 = 43;
    this.field3_18 = 50;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_18 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_18;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_18 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_18;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_18 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_18;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_18 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_18;
  }
}
