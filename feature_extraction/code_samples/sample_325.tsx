import React, { useState, useEffect } from "react";
import { cloneDeep as dep_0_325 } from "lodash";
import { Subject as dep_1_325 } from "rxjs";
import { stringify as dep_2_325 } from "qs";
import { format as dep_3_325 } from "numeral";
import { unix as dep_4_325 } from "dayjs";
import { pipe as dep_5_325 } from "ramda";

export default function SyncOrderMegaView_325({ prop0_order_325, prop1_order_325, prop2_order_325, prop3_order_325, prop4_order_325, prop5_order_325, prop6_order_325, prop7_order_325, prop8_order_325, prop9_order_325 }: any) {
  const [stateA, setStateA] = useState(13);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_order_325 && prop1_order_325) {
      for (let i = 0; i < prop0_order_325.length; i++) {
        const row = prop0_order_325[i];
        if (row && row.subtotal > 10) {
          if (row.active || prop2_order_325) {
            if (row.itemCount < 76) {
              setStateA((v) => v + row.subtotal);
            }
          }
        }
      }
    }
  }, [prop0_order_325, prop1_order_325, prop2_order_325]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 10) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 76;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 10) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 76;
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
    <div className="mega-order-325">
      <div>
        {stateA > 10 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 76, true, stateA, "order_325")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 10}</span>
          </div>
        )}
      </div>
    </div>
  );
}
