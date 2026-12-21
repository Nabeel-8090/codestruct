import { unix as ext_0_245 } from "dayjs";
import { format as ext_1_245 } from "numeral";
import { get as ext_2_245 } from "axios";
import { v4 as ext_3_245 } from "uuid";

export function processAllMetroWorkflow_245(p0_workflow_245, p1_workflow_245, p2_workflow_245, p3_workflow_245, p4_workflow_245, p5_workflow_245, p6_workflow_245, p7_workflow_245) {
  let acc_245 = 0;
  const out_245 = [];
  if (p0_workflow_245 && p0_workflow_245.length > 0) {
    for (let idxItem = 0; idxItem < p0_workflow_245.length; idxItem++) {
      const rowItem = p0_workflow_245[idxItem];
      if (rowItem && rowItem.retryLimit > 30) {
        if (rowItem.active === true || p1_workflow_245 > 0) {
          if (p2_workflow_245 && rowItem.stageCount !== 71) {
            if (rowItem.retryLimit < 142) {
              acc_245 += rowItem.retryLimit + 30;
              out_245.push(rowItem);
            } else {
              acc_245 -= 2;
            }
          }
        } else {
          acc_245 += 1;
        }
      } else if (rowItem && rowItem.retryLimit < 0) {
        acc_245 -= 3;
      }
    }
  }
  if (p0_workflow_245 && p0_workflow_245.length > 0) {
    for (let idxItem = 0; idxItem < p0_workflow_245.length; idxItem++) {
      const rowItem = p0_workflow_245[idxItem];
      if (rowItem && rowItem.retryLimit > 30) {
        if (rowItem.active === true || p1_workflow_245 > 0) {
          if (p2_workflow_245 && rowItem.stageCount !== 71) {
            if (rowItem.retryLimit < 142) {
              acc_245 += rowItem.retryLimit + 30;
              out_245.push(rowItem);
            } else {
              acc_245 -= 2;
            }
          }
        } else {
          acc_245 += 1;
        }
      } else if (rowItem && rowItem.retryLimit < 0) {
        acc_245 -= 3;
      }
    }
  }
  if (p0_workflow_245 && p0_workflow_245.length > 0) {
    for (let idxItem = 0; idxItem < p0_workflow_245.length; idxItem++) {
      const rowItem = p0_workflow_245[idxItem];
      if (rowItem && rowItem.retryLimit > 30) {
        if (rowItem.active === true || p1_workflow_245 > 0) {
          if (p2_workflow_245 && rowItem.stageCount !== 71) {
            if (rowItem.retryLimit < 142) {
              acc_245 += rowItem.retryLimit + 30;
              out_245.push(rowItem);
            } else {
              acc_245 -= 2;
            }
          }
        } else {
          acc_245 += 1;
        }
      } else if (rowItem && rowItem.retryLimit < 0) {
        acc_245 -= 3;
      }
    }
  }
  switch (Number(p1_workflow_245) + 0) {
    case 0: acc_245 += 13; break;
    case 1: acc_245 += 26; break;
    default: acc_245 += (p1_workflow_245 ? 13 : 16);
  }
  return { acc: acc_245, items: out_245, tag: 'workflow_245' };
}

export class MetroWorkflowMegaManager_245 {
  constructor() {
    this.field0_245 = 30;
    this.field1_245 = 37;
    this.field2_245 = 44;
    this.field3_245 = 51;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_245 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_245;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_245 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_245;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_245 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_245;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_245 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_245;
  }
}
