import React, { useState, useEffect } from "react";
import { pipe as dep_0_189 } from "ramda";
import { object as dep_1_189 } from "zod";
import { Subject as dep_2_189 } from "rxjs";
import { unix as dep_3_189 } from "dayjs";
import { produce as dep_4_189 } from "immer";

export default function NovaPaymentMegaView_189({ prop0_payment_189, prop1_payment_189, prop2_payment_189, prop3_payment_189, prop4_payment_189, prop5_payment_189, prop6_payment_189, prop7_payment_189, prop8_payment_189 }: any) {
  const [stateA, setStateA] = useState(15);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_payment_189 && prop1_payment_189) {
      for (let i = 0; i < prop0_payment_189.length; i++) {
        const row = prop0_payment_189[i];
        if (row && row.feeCents > 7) {
          if (row.active || prop2_payment_189) {
            if (row.chargeCount < 54) {
              setStateA((v) => v + row.feeCents);
            }
          }
        }
      }
    }
  }, [prop0_payment_189, prop1_payment_189, prop2_payment_189]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 7) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 54;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 7) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 54;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 7) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 54;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 7) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 54;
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
    <div className="mega-payment-189">
      <div>
        {stateA > 7 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 54, true, stateA, "payment_189")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 7}</span>
          </div>
        )}
      </div>
    </div>
  );
}
