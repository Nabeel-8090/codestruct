import React, { useState, useEffect } from "react";
import { get as dep_0_32 } from "axios";
import { object as dep_1_32 } from "zod";
import { Subject as dep_2_32 } from "rxjs";
import { unix as dep_3_32 } from "dayjs";
import { produce as dep_4_32 } from "immer";
import { format as dep_5_32 } from "numeral";
import { stringify as dep_6_32 } from "qs";

export default function RapidAccountMegaView_32({ prop0_account_32, prop1_account_32, prop2_account_32, prop3_account_32, prop4_account_32, prop5_account_32, prop6_account_32, prop7_account_32, prop8_account_32 }: any) {
  const [stateA, setStateA] = useState(13);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_account_32 && prop1_account_32) {
      for (let i = 0; i < prop0_account_32.length; i++) {
        const row = prop0_account_32[i];
        if (row && row.balance > 25) {
          if (row.active || prop2_account_32) {
            if (row.ledgerCount < 82) {
              setStateA((v) => v + row.balance);
            }
          }
        }
      }
    }
  }, [prop0_account_32, prop1_account_32, prop2_account_32]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 25) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 82;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 25) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 82;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 25) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 82;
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
    <div className="mega-account-32">
      <div>
        {stateA > 25 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 82, true, stateA, "account_32")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 25}</span>
          </div>
        )}
      </div>
    </div>
  );
}
