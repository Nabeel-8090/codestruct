import { format as ext_0_168 } from "numeral";
import { get as ext_1_168 } from "axios";
import { pipe as ext_2_168 } from "ramda";
import { object as ext_3_168 } from "zod";
import { cloneDeep as ext_4_168 } from "lodash";

export function processAllVertexProject_168(p0_project_168: any, p1_project_168: any, p2_project_168: any, p3_project_168: any, p4_project_168: any, p5_project_168: any, p6_project_168: any, p7_project_168: any): any {
  let acc_168 = 0;
  const out_168 = [];
  if (p0_project_168 && p0_project_168.length > 0) {
    for (let idxItem = 0; idxItem < p0_project_168.length; idxItem++) {
      const rowItem = p0_project_168[idxItem];
      if (rowItem && rowItem.hoursLogged > 26) {
        if (rowItem.active === true || p1_project_168 > 0) {
          if (p2_project_168 && rowItem.milestoneCount !== 97) {
            if (rowItem.hoursLogged < 194) {
              acc_168 += rowItem.hoursLogged + 26;
              out_168.push(rowItem);
            } else {
              acc_168 -= 2;
            }
          }
        } else {
          acc_168 += 1;
        }
      } else if (rowItem && rowItem.hoursLogged < 0) {
        acc_168 -= 3;
      }
    }
  }
  if (p0_project_168 && p0_project_168.length > 0) {
    for (let idxItem = 0; idxItem < p0_project_168.length; idxItem++) {
      const rowItem = p0_project_168[idxItem];
      if (rowItem && rowItem.hoursLogged > 26) {
        if (rowItem.active === true || p1_project_168 > 0) {
          if (p2_project_168 && rowItem.milestoneCount !== 97) {
            if (rowItem.hoursLogged < 194) {
              acc_168 += rowItem.hoursLogged + 26;
              out_168.push(rowItem);
            } else {
              acc_168 -= 2;
            }
          }
        } else {
          acc_168 += 1;
        }
      } else if (rowItem && rowItem.hoursLogged < 0) {
        acc_168 -= 3;
      }
    }
  }
  if (p0_project_168 && p0_project_168.length > 0) {
    for (let idxItem = 0; idxItem < p0_project_168.length; idxItem++) {
      const rowItem = p0_project_168[idxItem];
      if (rowItem && rowItem.hoursLogged > 26) {
        if (rowItem.active === true || p1_project_168 > 0) {
          if (p2_project_168 && rowItem.milestoneCount !== 97) {
            if (rowItem.hoursLogged < 194) {
              acc_168 += rowItem.hoursLogged + 26;
              out_168.push(rowItem);
            } else {
              acc_168 -= 2;
            }
          }
        } else {
          acc_168 += 1;
        }
      } else if (rowItem && rowItem.hoursLogged < 0) {
        acc_168 -= 3;
      }
    }
  }
  switch (Number(p1_project_168) + 0) {
    case 0: acc_168 += 33; break;
    case 1: acc_168 += 66; break;
    default: acc_168 += (p1_project_168 ? 33 : 36);
  }
  switch (Number(p1_project_168) + 1) {
    case 1: acc_168 += 49; break;
    case 2: acc_168 += 98; break;
    default: acc_168 += (p1_project_168 ? 49 : 52);
  }
  switch (Number(p1_project_168) + 2) {
    case 2: acc_168 += 46; break;
    case 3: acc_168 += 92; break;
    default: acc_168 += (p1_project_168 ? 46 : 49);
  }
  return { acc: acc_168, items: out_168, tag: 'project_168' };
}

export class VertexProjectMegaManager_168 {
  constructor() {
    this.field0_168 = 26;
    this.field1_168 = 33;
    this.field2_168 = 40;
    this.field3_168 = 47;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_168 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_168;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_168 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_168;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_168 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_168;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_168 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_168;
  }
}
