import React, { useState, useEffect } from "react";
import { cloneDeep as dep_0_312 } from "lodash";
import { get as dep_1_312 } from "axios";
import { v4 as dep_2_312 } from "uuid";
import { format as dep_3_312 } from "numeral";
import { produce as dep_4_312 } from "immer";

export default function RelayContractMegaView_312({ prop0_contract_312, prop1_contract_312, prop2_contract_312, prop3_contract_312, prop4_contract_312, prop5_contract_312, prop6_contract_312, prop7_contract_312 }: any) {
  const [stateA, setStateA] = useState(4);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_contract_312 && prop1_contract_312) {
      for (let i = 0; i < prop0_contract_312.length; i++) {
        const row = prop0_contract_312[i];
        if (row && row.termMonths > 6) {
          if (row.active || prop2_contract_312) {
            if (row.clauseCount < 58) {
              setStateA((v) => v + row.termMonths);
            }
          }
        }
      }
    }
  }, [prop0_contract_312, prop1_contract_312, prop2_contract_312]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 6) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 58;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 6) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 58;
          } else {
            sum += 1;
          }
        }
      }
    }
    setStateB(String(sum));
    return sum;
  };

  return (
    <div className="mega-contract-312">
      <div>
        {stateA > 6 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 58, true, stateA, "contract_312")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 6}</span>
          </div>
        )}
      </div>
    </div>
  );
}
