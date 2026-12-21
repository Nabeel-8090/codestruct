import { cloneDeep as ext_0_220 } from "lodash";
import { unix as ext_1_220 } from "dayjs";
import { stringify as ext_2_220 } from "qs";
import { format as ext_3_220 } from "numeral";
import { object as ext_4_220 } from "zod";
import { v4 as ext_5_220 } from "uuid";
import { produce as ext_6_220 } from "immer";

export function processAllPulseWorkflow_220(p0_workflow_220, p1_workflow_220, p2_workflow_220, p3_workflow_220, p4_workflow_220, p5_workflow_220, p6_workflow_220, p7_workflow_220, p8_workflow_220) {
  let acc_220 = 0;
  const out_220 = [];
  if (p0_workflow_220 && p0_workflow_220.length > 0) {
    for (let idxItem = 0; idxItem < p0_workflow_220.length; idxItem++) {
      const rowItem = p0_workflow_220[idxItem];
      if (rowItem && rowItem.retryLimit > 36) {
        if (rowItem.active === true || p1_workflow_220 > 0) {
          if (p2_workflow_220 && rowItem.stageCount !== 74) {
            if (rowItem.retryLimit < 148) {
              acc_220 += rowItem.retryLimit + 36;
              out_220.push(rowItem);
            } else {
              acc_220 -= 2;
            }
          }
        } else {
          acc_220 += 1;
        }
      } else if (rowItem && rowItem.retryLimit < 0) {
        acc_220 -= 3;
      }
    }
  }
  if (p0_workflow_220 && p0_workflow_220.length > 0) {
    for (let idxItem = 0; idxItem < p0_workflow_220.length; idxItem++) {
      const rowItem = p0_workflow_220[idxItem];
      if (rowItem && rowItem.retryLimit > 36) {
        if (rowItem.active === true || p1_workflow_220 > 0) {
          if (p2_workflow_220 && rowItem.stageCount !== 74) {
            if (rowItem.retryLimit < 148) {
              acc_220 += rowItem.retryLimit + 36;
              out_220.push(rowItem);
            } else {
              acc_220 -= 2;
            }
          }
        } else {
          acc_220 += 1;
        }
      } else if (rowItem && rowItem.retryLimit < 0) {
        acc_220 -= 3;
      }
    }
  }
  switch (Number(p1_workflow_220) + 0) {
    case 0: acc_220 += 20; break;
    case 1: acc_220 += 40; break;
    default: acc_220 += (p1_workflow_220 ? 20 : 23);
  }
  return { acc: acc_220, items: out_220, tag: 'workflow_220' };
}

export class PulseWorkflowMegaManager_220 {
  constructor() {
    this.field0_220 = 36;
    this.field1_220 = 43;
    this.field2_220 = 50;
    this.field3_220 = 57;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_220 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_220;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_220 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_220;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_220 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_220;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_220 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_220;
  }
}
