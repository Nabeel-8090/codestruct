import React, { useState, useEffect } from "react";
import { v4 as dep_0_448 } from "uuid";
import { object as dep_1_448 } from "zod";
import { stringify as dep_2_448 } from "qs";
import { cloneDeep as dep_3_448 } from "lodash";
import { unix as dep_4_448 } from "dayjs";
import { pipe as dep_5_448 } from "ramda";

export default function VaultBillingMegaView_448({ prop0_billing_448, prop1_billing_448, prop2_billing_448, prop3_billing_448, prop4_billing_448, prop5_billing_448, prop6_billing_448, prop7_billing_448, prop8_billing_448, prop9_billing_448 }: any) {
  const [stateA, setStateA] = useState(12);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_billing_448 && prop1_billing_448) {
      for (let i = 0; i < prop0_billing_448.length; i++) {
        const row = prop0_billing_448[i];
        if (row && row.taxRate > 6) {
          if (row.active || prop2_billing_448) {
            if (row.cycleCount < 65) {
              setStateA((v) => v + row.taxRate);
            }
          }
        }
      }
    }
  }, [prop0_billing_448, prop1_billing_448, prop2_billing_448]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 6) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 65;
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
            sum += Number(stateC[j]) + 65;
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
            sum += Number(stateC[j]) + 65;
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
    <div className="mega-billing-448">
      <div>
        {stateA > 6 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 65, true, stateA, "billing_448")}>Run</button>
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
