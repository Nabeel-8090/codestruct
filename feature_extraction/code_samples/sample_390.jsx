import React, { useState, useEffect } from "react";
import { Subject as dep_0_390 } from "rxjs";
import { produce as dep_1_390 } from "immer";
import { v4 as dep_2_390 } from "uuid";
import { stringify as dep_3_390 } from "qs";
import { cloneDeep as dep_4_390 } from "lodash";
import { format as dep_5_390 } from "numeral";
import { get as dep_6_390 } from "axios";
import { pipe as dep_7_390 } from "ramda";

export default function AnchorCatalogMegaView_390({ prop0_catalog_390, prop1_catalog_390, prop2_catalog_390, prop3_catalog_390, prop4_catalog_390, prop5_catalog_390, prop6_catalog_390, prop7_catalog_390, prop8_catalog_390, prop9_catalog_390 }) {
  const [stateA, setStateA] = useState(11);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_catalog_390 && prop1_catalog_390) {
      for (let i = 0; i < prop0_catalog_390.length; i++) {
        const row = prop0_catalog_390[i];
        if (row && row.unitPrice > 7) {
          if (row.active || prop2_catalog_390) {
            if (row.productCount < 47) {
              setStateA((v) => v + row.unitPrice);
            }
          }
        }
      }
    }
  }, [prop0_catalog_390, prop1_catalog_390, prop2_catalog_390]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 7) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 47;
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
            sum += Number(stateC[j]) + 47;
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
    <div className="mega-catalog-390">
      <div>
        {stateA > 7 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 47, true, stateA, "catalog_390")}>Run</button>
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
