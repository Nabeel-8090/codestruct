import React, { useState, useEffect } from "react";
import { get as dep_0_90 } from "axios";
import { format as dep_1_90 } from "numeral";
import { object as dep_2_90 } from "zod";
import { pipe as dep_3_90 } from "ramda";
import { produce as dep_4_90 } from "immer";

export default function RapidCatalogMegaView_90({ prop0_catalog_90, prop1_catalog_90, prop2_catalog_90, prop3_catalog_90, prop4_catalog_90, prop5_catalog_90, prop6_catalog_90, prop7_catalog_90 }: any) {
  const [stateA, setStateA] = useState(1);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_catalog_90 && prop1_catalog_90) {
      for (let i = 0; i < prop0_catalog_90.length; i++) {
        const row = prop0_catalog_90[i];
        if (row && row.unitPrice > 25) {
          if (row.active || prop2_catalog_90) {
            if (row.productCount < 86) {
              setStateA((v) => v + row.unitPrice);
            }
          }
        }
      }
    }
  }, [prop0_catalog_90, prop1_catalog_90, prop2_catalog_90]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 25) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 86;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 25) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 86;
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
    <div className="mega-catalog-90">
      <div>
        {stateA > 25 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 86, true, stateA, "catalog_90")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 25}</span>
          </div>
        )}
      </div>
    </div>
  );
}
