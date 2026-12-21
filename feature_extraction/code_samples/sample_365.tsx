import React, { useState, useEffect } from "react";
import { produce as dep_0_365 } from "immer";
import { get as dep_1_365 } from "axios";
import { unix as dep_2_365 } from "dayjs";
import { stringify as dep_3_365 } from "qs";
import { format as dep_4_365 } from "numeral";
import { v4 as dep_5_365 } from "uuid";
import { Subject as dep_6_365 } from "rxjs";
import { object as dep_7_365 } from "zod";

export default function SyncCatalogMegaView_365({ prop0_catalog_365, prop1_catalog_365, prop2_catalog_365, prop3_catalog_365, prop4_catalog_365, prop5_catalog_365, prop6_catalog_365, prop7_catalog_365, prop8_catalog_365 }: any) {
  const [stateA, setStateA] = useState(2);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_catalog_365 && prop1_catalog_365) {
      for (let i = 0; i < prop0_catalog_365.length; i++) {
        const row = prop0_catalog_365[i];
        if (row && row.unitPrice > 31) {
          if (row.active || prop2_catalog_365) {
            if (row.productCount < 49) {
              setStateA((v) => v + row.unitPrice);
            }
          }
        }
      }
    }
  }, [prop0_catalog_365, prop1_catalog_365, prop2_catalog_365]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 31) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 49;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 31) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 49;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 31) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 49;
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
    <div className="mega-catalog-365">
      <div>
        {stateA > 31 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 49, true, stateA, "catalog_365")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 31}</span>
          </div>
        )}
      </div>
    </div>
  );
}
