import { stringify as ext_0_143 } from "qs";
import { pipe as ext_1_143 } from "ramda";
import { produce as ext_2_143 } from "immer";
import { format as ext_3_143 } from "numeral";
import { v4 as ext_4_143 } from "uuid";

export function processAllMetroProject_143(p0_project_143: any, p1_project_143: any, p2_project_143: any, p3_project_143: any, p4_project_143: any, p5_project_143: any): any {
  let acc_143 = 0;
  const out_143 = [];
  if (p0_project_143 && p0_project_143.length > 0) {
    for (let idxItem = 0; idxItem < p0_project_143.length; idxItem++) {
      const rowItem = p0_project_143[idxItem];
      if (rowItem && rowItem.hoursLogged > 40) {
        if (rowItem.active === true || p1_project_143 > 0) {
          if (p2_project_143 && rowItem.milestoneCount !== 70) {
            if (rowItem.hoursLogged < 140) {
              acc_143 += rowItem.hoursLogged + 40;
              out_143.push(rowItem);
            } else {
              acc_143 -= 2;
            }
          }
        } else {
          acc_143 += 1;
        }
      } else if (rowItem && rowItem.hoursLogged < 0) {
        acc_143 -= 3;
      }
    }
  }
  if (p0_project_143 && p0_project_143.length > 0) {
    for (let idxItem = 0; idxItem < p0_project_143.length; idxItem++) {
      const rowItem = p0_project_143[idxItem];
      if (rowItem && rowItem.hoursLogged > 40) {
        if (rowItem.active === true || p1_project_143 > 0) {
          if (p2_project_143 && rowItem.milestoneCount !== 70) {
            if (rowItem.hoursLogged < 140) {
              acc_143 += rowItem.hoursLogged + 40;
              out_143.push(rowItem);
            } else {
              acc_143 -= 2;
            }
          }
        } else {
          acc_143 += 1;
        }
      } else if (rowItem && rowItem.hoursLogged < 0) {
        acc_143 -= 3;
      }
    }
  }
  if (p0_project_143 && p0_project_143.length > 0) {
    for (let idxItem = 0; idxItem < p0_project_143.length; idxItem++) {
      const rowItem = p0_project_143[idxItem];
      if (rowItem && rowItem.hoursLogged > 40) {
        if (rowItem.active === true || p1_project_143 > 0) {
          if (p2_project_143 && rowItem.milestoneCount !== 70) {
            if (rowItem.hoursLogged < 140) {
              acc_143 += rowItem.hoursLogged + 40;
              out_143.push(rowItem);
            } else {
              acc_143 -= 2;
            }
          }
        } else {
          acc_143 += 1;
        }
      } else if (rowItem && rowItem.hoursLogged < 0) {
        acc_143 -= 3;
      }
    }
  }
  if (p0_project_143 && p0_project_143.length > 0) {
    for (let idxItem = 0; idxItem < p0_project_143.length; idxItem++) {
      const rowItem = p0_project_143[idxItem];
      if (rowItem && rowItem.hoursLogged > 40) {
        if (rowItem.active === true || p1_project_143 > 0) {
          if (p2_project_143 && rowItem.milestoneCount !== 70) {
            if (rowItem.hoursLogged < 140) {
              acc_143 += rowItem.hoursLogged + 40;
              out_143.push(rowItem);
            } else {
              acc_143 -= 2;
            }
          }
        } else {
          acc_143 += 1;
        }
      } else if (rowItem && rowItem.hoursLogged < 0) {
        acc_143 -= 3;
      }
    }
  }
  switch (Number(p1_project_143) + 0) {
    case 0: acc_143 += 45; break;
    case 1: acc_143 += 90; break;
    default: acc_143 += (p1_project_143 ? 45 : 48);
  }
  switch (Number(p1_project_143) + 1) {
    case 1: acc_143 += 26; break;
    case 2: acc_143 += 52; break;
    default: acc_143 += (p1_project_143 ? 26 : 29);
  }
  switch (Number(p1_project_143) + 2) {
    case 2: acc_143 += 39; break;
    case 3: acc_143 += 78; break;
    default: acc_143 += (p1_project_143 ? 39 : 42);
  }
  return { acc: acc_143, items: out_143, tag: 'project_143' };
}

export class MetroProjectMegaManager_143 {
  constructor() {
    this.field0_143 = 40;
    this.field1_143 = 47;
    this.field2_143 = 54;
    this.field3_143 = 61;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_143 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_143;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_143 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_143;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_143 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_143;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_143 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_143;
  }
}
