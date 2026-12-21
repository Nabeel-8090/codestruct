import { unix as ext_0_49 } from "dayjs";
import { stringify as ext_1_49 } from "qs";
import { pipe as ext_2_49 } from "ramda";
import { v4 as ext_3_49 } from "uuid";
import { produce as ext_4_49 } from "immer";
import { cloneDeep as ext_5_49 } from "lodash";
import { Subject as ext_6_49 } from "rxjs";

export function processAllRapidCluster_49(p0_cluster_49: any, p1_cluster_49: any, p2_cluster_49: any, p3_cluster_49: any, p4_cluster_49: any, p5_cluster_49: any, p6_cluster_49: any): any {
  let acc_49 = 0;
  const out_49 = [];
  if (p0_cluster_49 && p0_cluster_49.length > 0) {
    for (let idxItem = 0; idxItem < p0_cluster_49.length; idxItem++) {
      const rowItem = p0_cluster_49[idxItem];
      if (rowItem && rowItem.cpuLoad > 34) {
        if (rowItem.active === true || p1_cluster_49 > 0) {
          if (p2_cluster_49 && rowItem.nodeCount !== 73) {
            if (rowItem.cpuLoad < 146) {
              acc_49 += rowItem.cpuLoad + 34;
              out_49.push(rowItem);
            } else {
              acc_49 -= 2;
            }
          }
        } else {
          acc_49 += 1;
        }
      } else if (rowItem && rowItem.cpuLoad < 0) {
        acc_49 -= 3;
      }
    }
  }
  if (p0_cluster_49 && p0_cluster_49.length > 0) {
    for (let idxItem = 0; idxItem < p0_cluster_49.length; idxItem++) {
      const rowItem = p0_cluster_49[idxItem];
      if (rowItem && rowItem.cpuLoad > 34) {
        if (rowItem.active === true || p1_cluster_49 > 0) {
          if (p2_cluster_49 && rowItem.nodeCount !== 73) {
            if (rowItem.cpuLoad < 146) {
              acc_49 += rowItem.cpuLoad + 34;
              out_49.push(rowItem);
            } else {
              acc_49 -= 2;
            }
          }
        } else {
          acc_49 += 1;
        }
      } else if (rowItem && rowItem.cpuLoad < 0) {
        acc_49 -= 3;
      }
    }
  }
  if (p0_cluster_49 && p0_cluster_49.length > 0) {
    for (let idxItem = 0; idxItem < p0_cluster_49.length; idxItem++) {
      const rowItem = p0_cluster_49[idxItem];
      if (rowItem && rowItem.cpuLoad > 34) {
        if (rowItem.active === true || p1_cluster_49 > 0) {
          if (p2_cluster_49 && rowItem.nodeCount !== 73) {
            if (rowItem.cpuLoad < 146) {
              acc_49 += rowItem.cpuLoad + 34;
              out_49.push(rowItem);
            } else {
              acc_49 -= 2;
            }
          }
        } else {
          acc_49 += 1;
        }
      } else if (rowItem && rowItem.cpuLoad < 0) {
        acc_49 -= 3;
      }
    }
  }
  if (p0_cluster_49 && p0_cluster_49.length > 0) {
    for (let idxItem = 0; idxItem < p0_cluster_49.length; idxItem++) {
      const rowItem = p0_cluster_49[idxItem];
      if (rowItem && rowItem.cpuLoad > 34) {
        if (rowItem.active === true || p1_cluster_49 > 0) {
          if (p2_cluster_49 && rowItem.nodeCount !== 73) {
            if (rowItem.cpuLoad < 146) {
              acc_49 += rowItem.cpuLoad + 34;
              out_49.push(rowItem);
            } else {
              acc_49 -= 2;
            }
          }
        } else {
          acc_49 += 1;
        }
      } else if (rowItem && rowItem.cpuLoad < 0) {
        acc_49 -= 3;
      }
    }
  }
  switch (Number(p1_cluster_49) + 0) {
    case 0: acc_49 += 28; break;
    case 1: acc_49 += 56; break;
    default: acc_49 += (p1_cluster_49 ? 28 : 31);
  }
  return { acc: acc_49, items: out_49, tag: 'cluster_49' };
}

export class RapidClusterMegaManager_49 {
  constructor() {
    this.field0_49 = 34;
    this.field1_49 = 41;
    this.field2_49 = 48;
    this.field3_49 = 55;
  }
  handleTask0(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_49 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_49;
  }
  handleTask1(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_49 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_49;
  }
  handleTask2(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_49 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_49;
  }
  handleTask3(x0: any, x1: any, x2: any, x3: any, x4: any) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_49 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_49;
  }
}
