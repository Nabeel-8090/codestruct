import React, { useState, useEffect } from "react";
import { pipe as dep_0_444 } from "ramda";
import { Subject as dep_1_444 } from "rxjs";
import { cloneDeep as dep_2_444 } from "lodash";
import { stringify as dep_3_444 } from "qs";
import { unix as dep_4_444 } from "dayjs";
import { format as dep_5_444 } from "numeral";

export default function SparkTenantMegaView_444({ prop0_tenant_444, prop1_tenant_444, prop2_tenant_444, prop3_tenant_444, prop4_tenant_444, prop5_tenant_444, prop6_tenant_444, prop7_tenant_444, prop8_tenant_444, prop9_tenant_444 }) {
  const [stateA, setStateA] = useState(2);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_tenant_444 && prop1_tenant_444) {
      for (let i = 0; i < prop0_tenant_444.length; i++) {
        const row = prop0_tenant_444[i];
        if (row && row.usagePct > 6) {
          if (row.active || prop2_tenant_444) {
            if (row.quotaCount < 49) {
              setStateA((v) => v + row.usagePct);
            }
          }
        }
      }
    }
  }, [prop0_tenant_444, prop1_tenant_444, prop2_tenant_444]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 6) {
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
        if (stateC[j] && Number(stateC[j]) > 6) {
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
    <div className="mega-tenant-444">
      <div>
        {stateA > 6 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 49, true, stateA, "tenant_444")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 6}</span>
          </div>
        )}
      </div>
    </div>
  );
}
