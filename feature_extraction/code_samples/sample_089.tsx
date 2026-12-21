import React, { useState, useEffect } from "react";
import { stringify as dep_0_89 } from "qs";
import { produce as dep_1_89 } from "immer";
import { Subject as dep_2_89 } from "rxjs";
import { pipe as dep_3_89 } from "ramda";
import { unix as dep_4_89 } from "dayjs";
import { cloneDeep as dep_5_89 } from "lodash";
import { get as dep_6_89 } from "axios";
import { object as dep_7_89 } from "zod";

export default function NovaPaymentMegaView_89({ prop0_payment_89, prop1_payment_89, prop2_payment_89, prop3_payment_89, prop4_payment_89, prop5_payment_89, prop6_payment_89, prop7_payment_89 }: any) {
  const [stateA, setStateA] = useState(15);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_payment_89 && prop1_payment_89) {
      for (let i = 0; i < prop0_payment_89.length; i++) {
        const row = prop0_payment_89[i];
        if (row && row.feeCents > 20) {
          if (row.active || prop2_payment_89) {
            if (row.chargeCount < 81) {
              setStateA((v) => v + row.feeCents);
            }
          }
        }
      }
    }
  }, [prop0_payment_89, prop1_payment_89, prop2_payment_89]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 20) {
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
        if (stateC[j] && Number(stateC[j]) > 20) {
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
    <div className="mega-payment-89">
      <div>
        {stateA > 20 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 81, true, stateA, "payment_89")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 20}</span>
          </div>
        )}
      </div>
    </div>
  );
}
