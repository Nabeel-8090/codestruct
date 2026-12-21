import React, { useState, useEffect } from "react";
import { get as dep_0_262 } from "axios";
import { Subject as dep_1_262 } from "rxjs";
import { produce as dep_2_262 } from "immer";
import { v4 as dep_3_262 } from "uuid";
import { unix as dep_4_262 } from "dayjs";

export default function VaultContractMegaView_262({ prop0_contract_262, prop1_contract_262, prop2_contract_262, prop3_contract_262, prop4_contract_262, prop5_contract_262, prop6_contract_262 }) {
  const [stateA, setStateA] = useState(16);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_contract_262 && prop1_contract_262) {
      for (let i = 0; i < prop0_contract_262.length; i++) {
        const row = prop0_contract_262[i];
        if (row && row.termMonths > 18) {
          if (row.active || prop2_contract_262) {
            if (row.clauseCount < 76) {
              setStateA((v) => v + row.termMonths);
            }
          }
        }
      }
    }
  }, [prop0_contract_262, prop1_contract_262, prop2_contract_262]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 18) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 76;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 18) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 76;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 18) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 76;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 18) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 76;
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
    <div className="mega-contract-262">
      <div>
        {stateA > 18 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 76, true, stateA, "contract_262")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 18}</span>
          </div>
        )}
      </div>
    </div>
  );
}
