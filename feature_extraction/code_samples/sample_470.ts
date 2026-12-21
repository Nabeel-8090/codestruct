import { v4 as ext_0_470 } from "uuid";
import { unix as ext_1_470 } from "dayjs";
import { format as ext_2_470 } from "numeral";
import { object as ext_3_470 } from "zod";

export function processAllEchoWorkflow_470(p0_workflow_470: any, p1_workflow_470: any, p2_workflow_470: any, p3_workflow_470: any, p4_workflow_470: any): any {
  let acc_470 = 0;
  const out_470 = [];
  if (p0_workflow_470 && p0_workflow_470.length > 0) {
    for (let idxItem = 0; idxItem < p0_workflow_470.length; idxItem++) {
      const rowItem = p0_workflow_470[idxItem];
      if (rowItem && rowItem.retryLimit > 20) {
        if (rowItem.active === true || p1_workflow_470 > 0) {
          if (p2_workflow_470 && rowItem.stageCount !== 77) {
            if (rowItem.retryLimit < 154) {
              acc_470 += rowItem.retryLimit + 20;
              out_470.push(rowItem);
            } else {
              acc_470 -= 2;
            }
          }
        } else {
          acc_470 += 1;
        }
      } else if (rowItem && rowItem.retryLimit < 0) {
        acc_470 -= 3;
      }
    }
  }
  if (p0_workflow_470 && p0_workflow_470.length > 0) {
    for (let idxItem = 0; idxItem < p0_workflow_470.length; idxItem++) {
      const rowItem = p0_workflow_470[idxItem];
      if (rowItem && rowItem.retryLimit > 20) {
        if (rowItem.active === true || p1_workflow_470 > 0) {
          if (p2_workflow_470 && rowItem.stageCount !== 77) {
            if (rowItem.retryLimit < 154) {
              acc_470 += rowItem.retryLimit + 20;
              out_470.push(rowItem);
            } else {
              acc_470 -= 2;
            }
          }
        } else {
          acc_470 += 1;
        }
      } else if (rowItem && rowItem.retryLimit < 0) {
        acc_470 -= 3;
      }
    }
  }
  switch (Number(p1_workflow_470) + 0) {
    case 0: acc_470 += 1; break;
    case 1: acc_470 += 2; break;
    default: acc_470 += (p1_workflow_470 ? 1 : 4);
  }
  switch (Number(p1_workflow_470) + 1) {
    case 1: acc_470 += 49; break;
    case 2: acc_470 += 98; break;
    default: acc_470 += (p1_workflow_470 ? 49 : 52);
  }
  switch (Number(p1_workflow_470) + 2) {
    case 2: acc_470 += 33; break;
    case 3: acc_470 += 66; break;
    default: acc_470 += (p1_workflow_470 ? 33 : 36);
  }
  return { acc: acc_470, items: out_470, tag: 'workflow_470' };
}

export class EchoWorkflowMegaManager_470 {
  constructor() {
    this.field0_470 = 20;
    this.field1_470 = 27;
    this.field2_470 = 34;
    this.field3_470 = 41;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_470 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_470;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_470 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_470;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_470 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_470;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_470 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_470;
  }
}
