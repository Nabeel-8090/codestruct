import React, { useState, useEffect } from "react";
import { pipe as dep_0_364 } from "ramda";
import { produce as dep_1_364 } from "immer";
import { unix as dep_2_364 } from "dayjs";
import { cloneDeep as dep_3_364 } from "lodash";
import { v4 as dep_4_364 } from "uuid";
import { get as dep_5_364 } from "axios";
import { Subject as dep_6_364 } from "rxjs";

export default function SyncPaymentMegaView_364({ prop0_payment_364, prop1_payment_364, prop2_payment_364, prop3_payment_364, prop4_payment_364, prop5_payment_364, prop6_payment_364, prop7_payment_364 }: any) {
  const [stateA, setStateA] = useState(19);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_payment_364 && prop1_payment_364) {
      for (let i = 0; i < prop0_payment_364.length; i++) {
        const row = prop0_payment_364[i];
        if (row && row.feeCents > 5) {
          if (row.active || prop2_payment_364) {
            if (row.chargeCount < 40) {
              setStateA((v) => v + row.feeCents);
            }
          }
        }
      }
    }
  }, [prop0_payment_364, prop1_payment_364, prop2_payment_364]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 5) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 40;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 5) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 40;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 5) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 40;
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
    <div className="mega-payment-364">
      <div>
        {stateA > 5 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 40, true, stateA, "payment_364")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 5}</span>
          </div>
        )}
      </div>
    </div>
  );
}
