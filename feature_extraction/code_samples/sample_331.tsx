import React, { useState, useEffect } from "react";
import { unix as dep_0_331 } from "dayjs";
import { produce as dep_1_331 } from "immer";
import { stringify as dep_2_331 } from "qs";
import { Subject as dep_3_331 } from "rxjs";
import { pipe as dep_4_331 } from "ramda";
import { v4 as dep_5_331 } from "uuid";

export default function VaultInventoryMegaView_331({ prop0_inventory_331, prop1_inventory_331, prop2_inventory_331, prop3_inventory_331, prop4_inventory_331, prop5_inventory_331, prop6_inventory_331, prop7_inventory_331, prop8_inventory_331, prop9_inventory_331 }: any) {
  const [stateA, setStateA] = useState(14);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_inventory_331 && prop1_inventory_331) {
      for (let i = 0; i < prop0_inventory_331.length; i++) {
        const row = prop0_inventory_331[i];
        if (row && row.stockLevel > 34) {
          if (row.active || prop2_inventory_331) {
            if (row.skuCount < 77) {
              setStateA((v) => v + row.stockLevel);
            }
          }
        }
      }
    }
  }, [prop0_inventory_331, prop1_inventory_331, prop2_inventory_331]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 34) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 77;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 34) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 77;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 34) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 77;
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
    <div className="mega-inventory-331">
      <div>
        {stateA > 34 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 77, true, stateA, "inventory_331")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 34}</span>
          </div>
        )}
      </div>
    </div>
  );
}
