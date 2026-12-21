import React, { useState, useEffect } from "react";
import { pipe as dep_0_15 } from "ramda";
import { object as dep_1_15 } from "zod";
import { get as dep_2_15 } from "axios";
import { cloneDeep as dep_3_15 } from "lodash";
import { produce as dep_4_15 } from "immer";
import { stringify as dep_5_15 } from "qs";
import { v4 as dep_6_15 } from "uuid";

export default function SmartCatalogMegaView_15({ prop0_catalog_15, prop1_catalog_15, prop2_catalog_15, prop3_catalog_15, prop4_catalog_15, prop5_catalog_15, prop6_catalog_15, prop7_catalog_15, prop8_catalog_15, prop9_catalog_15 }: any) {
  const [stateA, setStateA] = useState(3);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_catalog_15 && prop1_catalog_15) {
      for (let i = 0; i < prop0_catalog_15.length; i++) {
        const row = prop0_catalog_15[i];
        if (row && row.unitPrice > 7) {
          if (row.active || prop2_catalog_15) {
            if (row.productCount < 53) {
              setStateA((v) => v + row.unitPrice);
            }
          }
        }
      }
    }
  }, [prop0_catalog_15, prop1_catalog_15, prop2_catalog_15]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 7) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 53;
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
            sum += Number(stateC[j]) + 53;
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
    <div className="mega-catalog-15">
      <div>
        {stateA > 7 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 53, true, stateA, "catalog_15")}>Run</button>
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
