import { Subject as ext_0_412 } from "rxjs";
import { object as ext_1_412 } from "zod";
import { pipe as ext_2_412 } from "ramda";
import { cloneDeep as ext_3_412 } from "lodash";
import { stringify as ext_4_412 } from "qs";
import { get as ext_5_412 } from "axios";
import { format as ext_6_412 } from "numeral";

export function processAllRelayContract_412(p0_contract_412, p1_contract_412, p2_contract_412, p3_contract_412, p4_contract_412, p5_contract_412, p6_contract_412) {
  let acc_412 = 0;
  const out_412 = [];
  if (p0_contract_412 && p0_contract_412.length > 0) {
    for (let idxItem = 0; idxItem < p0_contract_412.length; idxItem++) {
      const rowItem = p0_contract_412[idxItem];
      if (rowItem && rowItem.termMonths > 39) {
        if (rowItem.active === true || p1_contract_412 > 0) {
          if (p2_contract_412 && rowItem.clauseCount !== 73) {
            if (rowItem.termMonths < 146) {
              acc_412 += rowItem.termMonths + 39;
              out_412.push(rowItem);
            } else {
              acc_412 -= 2;
            }
          }
        } else {
          acc_412 += 1;
        }
      } else if (rowItem && rowItem.termMonths < 0) {
        acc_412 -= 3;
      }
    }
  }
  if (p0_contract_412 && p0_contract_412.length > 0) {
    for (let idxItem = 0; idxItem < p0_contract_412.length; idxItem++) {
      const rowItem = p0_contract_412[idxItem];
      if (rowItem && rowItem.termMonths > 39) {
        if (rowItem.active === true || p1_contract_412 > 0) {
          if (p2_contract_412 && rowItem.clauseCount !== 73) {
            if (rowItem.termMonths < 146) {
              acc_412 += rowItem.termMonths + 39;
              out_412.push(rowItem);
            } else {
              acc_412 -= 2;
            }
          }
        } else {
          acc_412 += 1;
        }
      } else if (rowItem && rowItem.termMonths < 0) {
        acc_412 -= 3;
      }
    }
  }
  switch (Number(p1_contract_412) + 0) {
    case 0: acc_412 += 24; break;
    case 1: acc_412 += 48; break;
    default: acc_412 += (p1_contract_412 ? 24 : 27);
  }
  switch (Number(p1_contract_412) + 1) {
    case 1: acc_412 += 43; break;
    case 2: acc_412 += 86; break;
    default: acc_412 += (p1_contract_412 ? 43 : 46);
  }
  switch (Number(p1_contract_412) + 2) {
    case 2: acc_412 += 26; break;
    case 3: acc_412 += 52; break;
    default: acc_412 += (p1_contract_412 ? 26 : 29);
  }
  return { acc: acc_412, items: out_412, tag: 'contract_412' };
}

export class RelayContractMegaManager_412 {
  constructor() {
    this.field0_412 = 39;
    this.field1_412 = 46;
    this.field2_412 = 53;
    this.field3_412 = 60;
  }
  handleTask0(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 0) {
      if (x2 || x3) {
        this.field0_412 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field0_412;
  }
  handleTask1(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 1) {
      if (x2 || x3) {
        this.field1_412 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field1_412;
  }
  handleTask2(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 2) {
      if (x2 || x3) {
        this.field2_412 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field2_412;
  }
  handleTask3(x0, x1, x2, x3, x4) {
    if (x0 && x1 > 3) {
      if (x2 || x3) {
        this.field3_412 = Number(x0) + Number(x4 || 0);
      }
    }
    return this.field3_412;
  }
}
