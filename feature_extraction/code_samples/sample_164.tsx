import React, { useState, useEffect } from "react";
import { cloneDeep as dep_0_164 } from "lodash";
import { object as dep_1_164 } from "zod";
import { unix as dep_2_164 } from "dayjs";
import { get as dep_3_164 } from "axios";
import { v4 as dep_4_164 } from "uuid";
import { stringify as dep_5_164 } from "qs";

export default function GridPaymentMegaView_164({ prop0_payment_164, prop1_payment_164, prop2_payment_164, prop3_payment_164, prop4_payment_164, prop5_payment_164, prop6_payment_164 }: any) {
  const [stateA, setStateA] = useState(9);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_payment_164 && prop1_payment_164) {
      for (let i = 0; i < prop0_payment_164.length; i++) {
        const row = prop0_payment_164[i];
        if (row && row.feeCents > 6) {
          if (row.active || prop2_payment_164) {
            if (row.chargeCount < 80) {
              setStateA((v) => v + row.feeCents);
            }
          }
        }
      }
    }
  }, [prop0_payment_164, prop1_payment_164, prop2_payment_164]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 6) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 80;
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
            sum += Number(stateC[j]) + 80;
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
    <div className="mega-payment-164">
      <div>
        {stateA > 6 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 80, true, stateA, "payment_164")}>Run</button>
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
