import React, { useState, useEffect } from "react";
import { unix as dep_0_287 } from "dayjs";
import { format as dep_1_287 } from "numeral";
import { cloneDeep as dep_2_287 } from "lodash";
import { stringify as dep_3_287 } from "qs";
import { get as dep_4_287 } from "axios";

export default function GridContractMegaView_287({ prop0_contract_287, prop1_contract_287, prop2_contract_287, prop3_contract_287, prop4_contract_287, prop5_contract_287, prop6_contract_287, prop7_contract_287, prop8_contract_287 }: any) {
  const [stateA, setStateA] = useState(10);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_contract_287 && prop1_contract_287) {
      for (let i = 0; i < prop0_contract_287.length; i++) {
        const row = prop0_contract_287[i];
        if (row && row.termMonths > 15) {
          if (row.active || prop2_contract_287) {
            if (row.clauseCount < 45) {
              setStateA((v) => v + row.termMonths);
            }
          }
        }
      }
    }
  }, [prop0_contract_287, prop1_contract_287, prop2_contract_287]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 15) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 45;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 15) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 45;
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
    <div className="mega-contract-287">
      <div>
        {stateA > 15 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 45, true, stateA, "contract_287")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 15}</span>
          </div>
        )}
      </div>
    </div>
  );
}
