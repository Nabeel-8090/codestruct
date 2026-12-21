import React, { useState, useEffect } from "react";
import { Subject as dep_0_214 } from "rxjs";
import { stringify as dep_1_214 } from "qs";
import { object as dep_2_214 } from "zod";
import { cloneDeep as dep_3_214 } from "lodash";
import { produce as dep_4_214 } from "immer";
import { pipe as dep_5_214 } from "ramda";
import { unix as dep_6_214 } from "dayjs";

export default function SyncPaymentMegaView_214({ prop0_payment_214, prop1_payment_214, prop2_payment_214, prop3_payment_214, prop4_payment_214, prop5_payment_214, prop6_payment_214, prop7_payment_214, prop8_payment_214 }: any) {
  const [stateA, setStateA] = useState(13);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_payment_214 && prop1_payment_214) {
      for (let i = 0; i < prop0_payment_214.length; i++) {
        const row = prop0_payment_214[i];
        if (row && row.feeCents > 12) {
          if (row.active || prop2_payment_214) {
            if (row.chargeCount < 68) {
              setStateA((v) => v + row.feeCents);
            }
          }
        }
      }
    }
  }, [prop0_payment_214, prop1_payment_214, prop2_payment_214]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 12) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 68;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 12) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 68;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 12) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 68;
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
    <div className="mega-payment-214">
      <div>
        {stateA > 12 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 68, true, stateA, "payment_214")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 12}</span>
          </div>
        )}
      </div>
    </div>
  );
}
