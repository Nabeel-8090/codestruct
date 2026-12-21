import React, { useState, useEffect } from "react";
import { unix as dep_0_175 } from "dayjs";
import { v4 as dep_1_175 } from "uuid";
import { format as dep_2_175 } from "numeral";
import { Subject as dep_3_175 } from "rxjs";
import { pipe as dep_4_175 } from "ramda";
import { object as dep_5_175 } from "zod";
import { cloneDeep as dep_6_175 } from "lodash";
import { stringify as dep_7_175 } from "qs";

export default function PulseOrderMegaView_175({ prop0_order_175, prop1_order_175, prop2_order_175, prop3_order_175, prop4_order_175, prop5_order_175, prop6_order_175 }: any) {
  const [stateA, setStateA] = useState(11);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_order_175 && prop1_order_175) {
      for (let i = 0; i < prop0_order_175.length; i++) {
        const row = prop0_order_175[i];
        if (row && row.subtotal > 28) {
          if (row.active || prop2_order_175) {
            if (row.itemCount < 88) {
              setStateA((v) => v + row.subtotal);
            }
          }
        }
      }
    }
  }, [prop0_order_175, prop1_order_175, prop2_order_175]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 28) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 88;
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
            sum += Number(stateC[j]) + 88;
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
    <div className="mega-order-175">
      <div>
        {stateA > 28 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 88, true, stateA, "order_175")}>Run</button>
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
