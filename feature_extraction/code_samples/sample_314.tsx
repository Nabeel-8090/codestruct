import React, { useState, useEffect } from "react";
import { Subject as dep_0_314 } from "rxjs";
import { produce as dep_1_314 } from "immer";
import { v4 as dep_2_314 } from "uuid";
import { stringify as dep_3_314 } from "qs";
import { pipe as dep_4_314 } from "ramda";
import { unix as dep_5_314 } from "dayjs";
import { format as dep_6_314 } from "numeral";
import { object as dep_7_314 } from "zod";

export default function SyncPaymentMegaView_314({ prop0_payment_314, prop1_payment_314, prop2_payment_314, prop3_payment_314, prop4_payment_314, prop5_payment_314, prop6_payment_314, prop7_payment_314 }: any) {
  const [stateA, setStateA] = useState(17);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_payment_314 && prop1_payment_314) {
      for (let i = 0; i < prop0_payment_314.length; i++) {
        const row = prop0_payment_314[i];
        if (row && row.feeCents > 11) {
          if (row.active || prop2_payment_314) {
            if (row.chargeCount < 81) {
              setStateA((v) => v + row.feeCents);
            }
          }
        }
      }
    }
  }, [prop0_payment_314, prop1_payment_314, prop2_payment_314]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 11) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 81;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 11) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 81;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 11) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 81;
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
    <div className="mega-payment-314">
      <div>
        {stateA > 11 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 81, true, stateA, "payment_314")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 11}</span>
          </div>
        )}
      </div>
    </div>
  );
}
