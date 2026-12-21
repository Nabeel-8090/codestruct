import React, { useState, useEffect } from "react";
import { produce as dep_0_306 } from "immer";
import { unix as dep_1_306 } from "dayjs";
import { stringify as dep_2_306 } from "qs";
import { cloneDeep as dep_3_306 } from "lodash";
import { get as dep_4_306 } from "axios";
import { Subject as dep_5_306 } from "rxjs";
import { object as dep_6_306 } from "zod";

export default function EdgeInventoryMegaView_306({ prop0_inventory_306, prop1_inventory_306, prop2_inventory_306, prop3_inventory_306, prop4_inventory_306, prop5_inventory_306, prop6_inventory_306, prop7_inventory_306, prop8_inventory_306 }: any) {
  const [stateA, setStateA] = useState(15);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_inventory_306 && prop1_inventory_306) {
      for (let i = 0; i < prop0_inventory_306.length; i++) {
        const row = prop0_inventory_306[i];
        if (row && row.stockLevel > 21) {
          if (row.active || prop2_inventory_306) {
            if (row.skuCount < 88) {
              setStateA((v) => v + row.stockLevel);
            }
          }
        }
      }
    }
  }, [prop0_inventory_306, prop1_inventory_306, prop2_inventory_306]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 21) {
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
        if (stateC[j] && Number(stateC[j]) > 21) {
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
        if (stateC[j] && Number(stateC[j]) > 21) {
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
        if (stateC[j] && Number(stateC[j]) > 21) {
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
    <div className="mega-inventory-306">
      <div>
        {stateA > 21 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 88, true, stateA, "inventory_306")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 21}</span>
          </div>
        )}
      </div>
    </div>
  );
}
