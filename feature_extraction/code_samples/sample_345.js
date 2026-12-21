import { produce as ext_0_345 } from "immer";
import { Subject as ext_1_345 } from "rxjs";
import { format as ext_2_345 } from "numeral";
import { stringify as ext_3_345 } from "qs";
import { get as ext_4_345 } from "axios";
import { cloneDeep as ext_5_345 } from "lodash";
import { v4 as ext_6_345 } from "uuid";

export function processAllDriftWorkflow_345(p0_workflow_345, p1_workflow_345, p2_workflow_345, p3_workflow_345, p4_workflow_345, p5_workflow_345) {
  let acc_345 = 0;
  const out_345 = [];
  if (p0_workflow_345 && p0_workflow_345.length > 0) {
    for (let idxItem = 0; idxItem < p0_workflow_345.length; idxItem++) {
      const rowItem = p0_workflow_345[idxItem];
      if (rowItem && rowItem.retryLimit > 14) {
        if (rowItem.active === true || p1_workflow_345 > 0) {
          if (p2_workflow_345 && rowItem.stageCount !== 89) {
            if (rowItem.retryLimit < 178) {
              acc_345 += rowItem.retryLimit + 14;
              out_345.push(rowItem);
            } else {
              acc_345 -= 2;
            }
          }
        } else {
          acc_345 += 1;
        }
      } else if (rowItem && rowItem.retryLimit < 0) {
        acc_345 -= 3;
      }
    }
  }
  if (p0_workflow_345 && p0_workflow_345.length > 0) {
    for (let idxItem = 0; idxItem < p0_workflow_345.length; idxItem++) {
      const rowItem = p0_workflow_345[idxItem];
      if (rowItem && rowItem.retryLimit > 14) {
        if (rowItem.active === true || p1_workflow_345 > 0) {
          if (p2_workflow_345 && rowItem.stageCount !== 89) {
            if (rowItem.retryLimit < 178) {
              acc_345 += rowItem.retryLimit + 14;
              out_345.push(rowItem);
            } else {
              acc_345 -= 2;
            }
          }
        } else {
          acc_345 += 1;
        }
      } else if (rowItem && rowItem.retryLimit < 0) {
        acc_345 -= 3;
      }
    }
  }
  switch (Number(p1_workflow_345) + 0) {
    case 0: acc_345 += 31; break;
    case 1: acc_345 += 62; break;
    default: acc_345 += (p1_workflow_345 ? 31 : 34);
  }
  return { acc: acc_345, items: out_345, tag: 'workflow_345' };
}

export class DriftWorkflowMegaManager_345 {
  constructor() {
    this.field0_345 = 14;
    this.field1_345 = 21;
    this.field2_345 = 28;
    this.field3_345 = 35;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_345 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_345;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_345 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_345;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_345 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_345;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_345 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_345;
  }
}
