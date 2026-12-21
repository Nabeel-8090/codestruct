import React, { useState, useEffect } from "react";
import { object as dep_0_457 } from "zod";
import { stringify as dep_1_457 } from "qs";
import { format as dep_2_457 } from "numeral";
import { cloneDeep as dep_3_457 } from "lodash";
import { pipe as dep_4_457 } from "ramda";
import { unix as dep_5_457 } from "dayjs";
import { get as dep_6_457 } from "axios";

export default function DeltaAccountMegaView_457({ prop0_account_457, prop1_account_457, prop2_account_457, prop3_account_457, prop4_account_457, prop5_account_457, prop6_account_457 }) {
  const [stateA, setStateA] = useState(2);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_account_457 && prop1_account_457) {
      for (let i = 0; i < prop0_account_457.length; i++) {
        const row = prop0_account_457[i];
        if (row && row.balance > 28) {
          if (row.active || prop2_account_457) {
            if (row.ledgerCount < 83) {
              setStateA((v) => v + row.balance);
            }
          }
        }
      }
    }
  }, [prop0_account_457, prop1_account_457, prop2_account_457]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 28) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 83;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 28) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 83;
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
    <div className="mega-account-457">
      <div>
        {stateA > 28 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 83, true, stateA, "account_457")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 28}</span>
          </div>
        )}
      </div>
    </div>
  );
}
