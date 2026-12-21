import { cloneDeep as ext_0_293 } from "lodash";
import { pipe as ext_1_293 } from "ramda";
import { get as ext_2_293 } from "axios";
import { object as ext_3_293 } from "zod";

export function processAllBeaconProject_293(p0_project_293, p1_project_293, p2_project_293, p3_project_293, p4_project_293, p5_project_293, p6_project_293, p7_project_293, p8_project_293) {
  let acc_293 = 0;
  const out_293 = [];
  if (p0_project_293 && p0_project_293.length > 0) {
    for (let idxItem = 0; idxItem < p0_project_293.length; idxItem++) {
      const rowItem = p0_project_293[idxItem];
      if (rowItem && rowItem.hoursLogged > 21) {
        if (rowItem.active === true || p1_project_293 > 0) {
          if (p2_project_293 && rowItem.milestoneCount !== 73) {
            if (rowItem.hoursLogged < 146) {
              acc_293 += rowItem.hoursLogged + 21;
              out_293.push(rowItem);
            } else {
              acc_293 -= 2;
            }
          }
        } else {
          acc_293 += 1;
        }
      } else if (rowItem && rowItem.hoursLogged < 0) {
        acc_293 -= 3;
      }
    }
  }
  if (p0_project_293 && p0_project_293.length > 0) {
    for (let idxItem = 0; idxItem < p0_project_293.length; idxItem++) {
      const rowItem = p0_project_293[idxItem];
      if (rowItem && rowItem.hoursLogged > 21) {
        if (rowItem.active === true || p1_project_293 > 0) {
          if (p2_project_293 && rowItem.milestoneCount !== 73) {
            if (rowItem.hoursLogged < 146) {
              acc_293 += rowItem.hoursLogged + 21;
              out_293.push(rowItem);
            } else {
              acc_293 -= 2;
            }
          }
        } else {
          acc_293 += 1;
        }
      } else if (rowItem && rowItem.hoursLogged < 0) {
        acc_293 -= 3;
      }
    }
  }
  if (p0_project_293 && p0_project_293.length > 0) {
    for (let idxItem = 0; idxItem < p0_project_293.length; idxItem++) {
      const rowItem = p0_project_293[idxItem];
      if (rowItem && rowItem.hoursLogged > 21) {
        if (rowItem.active === true || p1_project_293 > 0) {
          if (p2_project_293 && rowItem.milestoneCount !== 73) {
            if (rowItem.hoursLogged < 146) {
              acc_293 += rowItem.hoursLogged + 21;
              out_293.push(rowItem);
            } else {
              acc_293 -= 2;
            }
          }
        } else {
          acc_293 += 1;
        }
      } else if (rowItem && rowItem.hoursLogged < 0) {
        acc_293 -= 3;
      }
    }
  }
  if (p0_project_293 && p0_project_293.length > 0) {
    for (let idxItem = 0; idxItem < p0_project_293.length; idxItem++) {
      const rowItem = p0_project_293[idxItem];
      if (rowItem && rowItem.hoursLogged > 21) {
        if (rowItem.active === true || p1_project_293 > 0) {
          if (p2_project_293 && rowItem.milestoneCount !== 73) {
            if (rowItem.hoursLogged < 146) {
              acc_293 += rowItem.hoursLogged + 21;
              out_293.push(rowItem);
            } else {
              acc_293 -= 2;
            }
          }
        } else {
          acc_293 += 1;
        }
      } else if (rowItem && rowItem.hoursLogged < 0) {
        acc_293 -= 3;
      }
    }
  }
  switch (Number(p1_project_293) + 0) {
    case 0: acc_293 += 29; break;
    case 1: acc_293 += 58; break;
    default: acc_293 += (p1_project_293 ? 29 : 32);
  }
  switch (Number(p1_project_293) + 1) {
    case 1: acc_293 += 36; break;
    case 2: acc_293 += 72; break;
    default: acc_293 += (p1_project_293 ? 36 : 39);
  }
  switch (Number(p1_project_293) + 2) {
    case 2: acc_293 += 11; break;
    case 3: acc_293 += 22; break;
    default: acc_293 += (p1_project_293 ? 11 : 14);
  }
  return { acc: acc_293, items: out_293, tag: 'project_293' };
}

export class BeaconProjectMegaManager_293 {
  constructor() {
    this.field0_293 = 21;
    this.field1_293 = 28;
    this.field2_293 = 35;
    this.field3_293 = 42;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_293 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_293;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_293 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_293;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_293 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_293;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_293 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_293;
  }
}
