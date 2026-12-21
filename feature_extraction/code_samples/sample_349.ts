import { pipe as ext_0_349 } from "ramda";
import { produce as ext_1_349 } from "immer";
import { Subject as ext_2_349 } from "rxjs";
import { v4 as ext_3_349 } from "uuid";
import { format as ext_4_349 } from "numeral";
import { get as ext_5_349 } from "axios";
import { cloneDeep as ext_6_349 } from "lodash";

export function processAllSyncCluster_349(p0_cluster_349: any, p1_cluster_349: any, p2_cluster_349: any, p3_cluster_349: any, p4_cluster_349: any, p5_cluster_349: any, p6_cluster_349: any, p7_cluster_349: any): any {
  let acc_349 = 0;
  const out_349 = [];
  if (p0_cluster_349 && p0_cluster_349.length > 0) {
    for (let idxItem = 0; idxItem < p0_cluster_349.length; idxItem++) {
      const rowItem = p0_cluster_349[idxItem];
      if (rowItem && rowItem.cpuLoad > 36) {
        if (rowItem.active === true || p1_cluster_349 > 0) {
          if (p2_cluster_349 && rowItem.nodeCount !== 96) {
            if (rowItem.cpuLoad < 192) {
              acc_349 += rowItem.cpuLoad + 36;
              out_349.push(rowItem);
            } else {
              acc_349 -= 2;
            }
          }
        } else {
          acc_349 += 1;
        }
      } else if (rowItem && rowItem.cpuLoad < 0) {
        acc_349 -= 3;
      }
    }
  }
  if (p0_cluster_349 && p0_cluster_349.length > 0) {
    for (let idxItem = 0; idxItem < p0_cluster_349.length; idxItem++) {
      const rowItem = p0_cluster_349[idxItem];
      if (rowItem && rowItem.cpuLoad > 36) {
        if (rowItem.active === true || p1_cluster_349 > 0) {
          if (p2_cluster_349 && rowItem.nodeCount !== 96) {
            if (rowItem.cpuLoad < 192) {
              acc_349 += rowItem.cpuLoad + 36;
              out_349.push(rowItem);
            } else {
              acc_349 -= 2;
            }
          }
        } else {
          acc_349 += 1;
        }
      } else if (rowItem && rowItem.cpuLoad < 0) {
        acc_349 -= 3;
      }
    }
  }
  switch (Number(p1_cluster_349) + 0) {
    case 0: acc_349 += 3; break;
    case 1: acc_349 += 6; break;
    default: acc_349 += (p1_cluster_349 ? 3 : 6);
  }
  return { acc: acc_349, items: out_349, tag: 'cluster_349' };
}

export class SyncClusterMegaManager_349 {
  constructor() {
    this.field0_349 = 36;
    this.field1_349 = 43;
    this.field2_349 = 50;
    this.field3_349 = 57;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_349 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_349;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_349 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_349;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_349 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_349;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_349 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_349;
  }
}
