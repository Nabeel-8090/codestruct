import React, { useState, useEffect } from "react";
import { format as dep_0_250 } from "numeral";
import { pipe as dep_1_250 } from "ramda";
import { v4 as dep_2_250 } from "uuid";
import { object as dep_3_250 } from "zod";
import { produce as dep_4_250 } from "immer";
import { get as dep_5_250 } from "axios";
import { cloneDeep as dep_6_250 } from "lodash";
import { Subject as dep_7_250 } from "rxjs";

export default function RelayOrderMegaView_250({ prop0_order_250, prop1_order_250, prop2_order_250, prop3_order_250, prop4_order_250, prop5_order_250, prop6_order_250, prop7_order_250, prop8_order_250 }: any) {
  const [stateA, setStateA] = useState(16);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_order_250 && prop1_order_250) {
      for (let i = 0; i < prop0_order_250.length; i++) {
        const row = prop0_order_250[i];
        if (row && row.subtotal > 17) {
          if (row.active || prop2_order_250) {
            if (row.itemCount < 85) {
              setStateA((v) => v + row.subtotal);
            }
          }
        }
      }
    }
  }, [prop0_order_250, prop1_order_250, prop2_order_250]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 17) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 85;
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
            sum += Number(stateC[j]) + 85;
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
            sum += Number(stateC[j]) + 85;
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
            sum += Number(stateC[j]) + 85;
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
    <div className="mega-order-250">
      <div>
        {stateA > 17 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 85, true, stateA, "order_250")}>Run</button>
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
