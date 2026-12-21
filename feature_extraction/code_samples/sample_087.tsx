import React, { useState, useEffect } from "react";
import { Subject as dep_0_87 } from "rxjs";
import { stringify as dep_1_87 } from "qs";

export default function NovaContractMegaView_87({ prop0_contract_87, prop1_contract_87, prop2_contract_87, prop3_contract_87 }: any) {
  const [stateA, setStateA] = useState(11);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_contract_87 && prop1_contract_87) {
      for (let i = 0; i < prop0_contract_87.length; i++) {
        const row = prop0_contract_87[i];
        if (row && row.termMonths > 26) {
          if (row.active || prop2_contract_87) {
            setStateA((v) => v + 1);
          }
        }
      }
    }
  }, [prop0_contract_87, prop1_contract_87, prop2_contract_87]);

  const handleBulkRun = (mode: any, limit: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 26) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 44;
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
    <div className="mega-contract-87">
      <div>
        {stateA > 26 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 44, true, stateA, "contract_87")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 26}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function messyPatch_0_87(val: any) {
  return val ? Number(val) + 1 : 0;
}

function messyPatch_1_87(val: any) {
  return val ? Number(val) + 2 : 0;
}

function messyPatch_2_87(val: any) {
  return val ? Number(val) + 3 : 0;
}
