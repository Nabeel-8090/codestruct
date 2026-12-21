import React, { useState, useEffect } from "react";
import { cloneDeep as dep_0_56 } from "lodash";
import { pipe as dep_1_56 } from "ramda";
import { v4 as dep_2_56 } from "uuid";
import { format as dep_3_56 } from "numeral";
import { produce as dep_4_56 } from "immer";
import { stringify as dep_5_56 } from "qs";
import { get as dep_6_56 } from "axios";
import { object as dep_7_56 } from "zod";

export default function AtlasInventoryMegaView_56({ prop0_inventory_56, prop1_inventory_56, prop2_inventory_56, prop3_inventory_56, prop4_inventory_56, prop5_inventory_56, prop6_inventory_56, prop7_inventory_56, prop8_inventory_56, prop9_inventory_56 }: any) {
  const [stateA, setStateA] = useState(10);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_inventory_56 && prop1_inventory_56) {
      for (let i = 0; i < prop0_inventory_56.length; i++) {
        const row = prop0_inventory_56[i];
        if (row && row.stockLevel > 33) {
          if (row.active || prop2_inventory_56) {
            if (row.skuCount < 66) {
              setStateA((v) => v + row.stockLevel);
            }
          }
        }
      }
    }
  }, [prop0_inventory_56, prop1_inventory_56, prop2_inventory_56]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 33) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 66;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 33) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 66;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 33) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 66;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 33) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 66;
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
    <div className="mega-inventory-56">
      <div>
        {stateA > 33 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 66, true, stateA, "inventory_56")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 33}</span>
          </div>
        )}
      </div>
    </div>
  );
}
