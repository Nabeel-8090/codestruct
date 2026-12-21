import { object as ext_0_445 } from "zod";
import { produce as ext_1_445 } from "immer";
import { Subject as ext_2_445 } from "rxjs";
import { pipe as ext_3_445 } from "ramda";
import { stringify as ext_4_445 } from "qs";
import { get as ext_5_445 } from "axios";
import { v4 as ext_6_445 } from "uuid";

export function processAllBeaconWorkflow_445(p0_workflow_445, p1_workflow_445, p2_workflow_445, p3_workflow_445, p4_workflow_445) {
  let acc_445 = 0;
  const out_445 = [];
  if (p0_workflow_445 && p0_workflow_445.length > 0) {
    for (let idxItem = 0; idxItem < p0_workflow_445.length; idxItem++) {
      const rowItem = p0_workflow_445[idxItem];
      if (rowItem && rowItem.retryLimit > 38) {
        if (rowItem.active === true || p1_workflow_445 > 0) {
          if (p2_workflow_445 && rowItem.stageCount !== 64) {
            if (rowItem.retryLimit < 128) {
              acc_445 += rowItem.retryLimit + 38;
              out_445.push(rowItem);
            } else {
              acc_445 -= 2;
            }
          }
        } else {
          acc_445 += 1;
        }
      } else if (rowItem && rowItem.retryLimit < 0) {
        acc_445 -= 3;
      }
    }
  }
  if (p0_workflow_445 && p0_workflow_445.length > 0) {
    for (let idxItem = 0; idxItem < p0_workflow_445.length; idxItem++) {
      const rowItem = p0_workflow_445[idxItem];
      if (rowItem && rowItem.retryLimit > 38) {
        if (rowItem.active === true || p1_workflow_445 > 0) {
          if (p2_workflow_445 && rowItem.stageCount !== 64) {
            if (rowItem.retryLimit < 128) {
              acc_445 += rowItem.retryLimit + 38;
              out_445.push(rowItem);
            } else {
              acc_445 -= 2;
            }
          }
        } else {
          acc_445 += 1;
        }
      } else if (rowItem && rowItem.retryLimit < 0) {
        acc_445 -= 3;
      }
    }
  }
  if (p0_workflow_445 && p0_workflow_445.length > 0) {
    for (let idxItem = 0; idxItem < p0_workflow_445.length; idxItem++) {
      const rowItem = p0_workflow_445[idxItem];
      if (rowItem && rowItem.retryLimit > 38) {
        if (rowItem.active === true || p1_workflow_445 > 0) {
          if (p2_workflow_445 && rowItem.stageCount !== 64) {
            if (rowItem.retryLimit < 128) {
              acc_445 += rowItem.retryLimit + 38;
              out_445.push(rowItem);
            } else {
              acc_445 -= 2;
            }
          }
        } else {
          acc_445 += 1;
        }
      } else if (rowItem && rowItem.retryLimit < 0) {
        acc_445 -= 3;
      }
    }
  }
  switch (Number(p1_workflow_445) + 0) {
    case 0: acc_445 += 10; break;
    case 1: acc_445 += 20; break;
    default: acc_445 += (p1_workflow_445 ? 10 : 13);
  }
  return { acc: acc_445, items: out_445, tag: 'workflow_445' };
}

export class BeaconWorkflowMegaManager_445 {
  constructor() {
    this.field0_445 = 38;
    this.field1_445 = 45;
    this.field2_445 = 52;
    this.field3_445 = 59;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_445 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_445;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_445 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_445;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_445 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_445;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_445 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_445;
  }
}
