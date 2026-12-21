import React, { useState, useEffect } from "react";
import { Subject as dep_0_57 } from "rxjs";
import { v4 as dep_1_57 } from "uuid";
import { produce as dep_2_57 } from "immer";
import { pipe as dep_3_57 } from "ramda";
import { format as dep_4_57 } from "numeral";
import { cloneDeep as dep_5_57 } from "lodash";
import { unix as dep_6_57 } from "dayjs";

export default function VertexAccountMegaView_57({ prop0_account_57, prop1_account_57, prop2_account_57, prop3_account_57, prop4_account_57, prop5_account_57, prop6_account_57, prop7_account_57 }: any) {
  const [stateA, setStateA] = useState(6);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_account_57 && prop1_account_57) {
      for (let i = 0; i < prop0_account_57.length; i++) {
        const row = prop0_account_57[i];
        if (row && row.balance > 16) {
          if (row.active || prop2_account_57) {
            if (row.ledgerCount < 79) {
              setStateA((v) => v + row.balance);
            }
          }
        }
      }
    }
  }, [prop0_account_57, prop1_account_57, prop2_account_57]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 16) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 79;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 16) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 79;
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
    <div className="mega-account-57">
      <div>
        {stateA > 16 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 79, true, stateA, "account_57")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 16}</span>
          </div>
        )}
      </div>
    </div>
  );
}
