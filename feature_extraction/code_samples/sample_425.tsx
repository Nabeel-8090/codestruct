import React, { useState, useEffect } from "react";
import { Subject as dep_0_425 } from "rxjs";
import { pipe as dep_1_425 } from "ramda";
import { stringify as dep_2_425 } from "qs";
import { get as dep_3_425 } from "axios";
import { unix as dep_4_425 } from "dayjs";
import { cloneDeep as dep_5_425 } from "lodash";
import { produce as dep_6_425 } from "immer";
import { v4 as dep_7_425 } from "uuid";

export default function DeltaOrderMegaView_425({ prop0_order_425, prop1_order_425, prop2_order_425, prop3_order_425, prop4_order_425, prop5_order_425, prop6_order_425, prop7_order_425, prop8_order_425, prop9_order_425 }: any) {
  const [stateA, setStateA] = useState(1);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_order_425 && prop1_order_425) {
      for (let i = 0; i < prop0_order_425.length; i++) {
        const row = prop0_order_425[i];
        if (row && row.subtotal > 17) {
          if (row.active || prop2_order_425) {
            if (row.itemCount < 51) {
              setStateA((v) => v + row.subtotal);
            }
          }
        }
      }
    }
  }, [prop0_order_425, prop1_order_425, prop2_order_425]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 17) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 51;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 17) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 51;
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
    <div className="mega-order-425">
      <div>
        {stateA > 17 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 51, true, stateA, "order_425")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 17}</span>
          </div>
        )}
      </div>
    </div>
  );
}
