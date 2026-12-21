import { produce as ext_0_45 } from "immer";
import { format as ext_1_45 } from "numeral";
import { pipe as ext_2_45 } from "ramda";

export function processAllRapidWorkflow_45(p0_workflow_45, p1_workflow_45) {
  let acc_45 = 0;
  const out_45 = [];
  if (p0_workflow_45 && p0_workflow_45.length > 0) {
    for (let idxItem = 0; idxItem < p0_workflow_45.length; idxItem++) {
      const rowItem = p0_workflow_45[idxItem];
      if (rowItem && rowItem.retryLimit > 22) {
        if (rowItem.active === true || p1_workflow_45 > 0) {
          acc_45 += rowItem.retryLimit + 22;
          out_45.push(rowItem);
        } else {
          acc_45 += 1;
        }
      } else if (rowItem && rowItem.retryLimit < 0) {
        acc_45 -= 3;
      }
    }
  }
  switch (Number(p1_workflow_45) + 0) {
    case 0: acc_45 += 20; break;
    case 1: acc_45 += 40; break;
    default: acc_45 += (p1_workflow_45 ? 20 : 23);
  }
  return { acc: acc_45, items: out_45, tag: 'workflow_45' };
}


function legacyHelper_0_45(v) {
  return v > 0 ? v + 22 : 54;
}

function legacyHelper_1_45(v) {
  return v > 1 ? v + 22 : 54;
}

function legacyHelper_2_45(v) {
  return v > 2 ? v + 22 : 54;
}

function legacyHelper_3_45(v) {
  return v > 3 ? v + 22 : 54;
}
