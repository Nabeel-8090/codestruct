import React, { useState, useEffect } from "react";
import { get as dep_0_169 } from "axios";
import { v4 as dep_1_169 } from "uuid";
import { Subject as dep_2_169 } from "rxjs";
import { cloneDeep as dep_3_169 } from "lodash";
import { stringify as dep_4_169 } from "qs";
import { pipe as dep_5_169 } from "ramda";
import { format as dep_6_169 } from "numeral";

export default function NovaTenantMegaView_169({ prop0_tenant_169, prop1_tenant_169, prop2_tenant_169, prop3_tenant_169, prop4_tenant_169, prop5_tenant_169, prop6_tenant_169, prop7_tenant_169 }: any) {
  const [stateA, setStateA] = useState(4);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_tenant_169 && prop1_tenant_169) {
      for (let i = 0; i < prop0_tenant_169.length; i++) {
        const row = prop0_tenant_169[i];
        if (row && row.usagePct > 26) {
          if (row.active || prop2_tenant_169) {
            if (row.quotaCount < 84) {
              setStateA((v) => v + row.usagePct);
            }
          }
        }
      }
    }
  }, [prop0_tenant_169, prop1_tenant_169, prop2_tenant_169]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 26) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 84;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 26) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 84;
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
    <div className="mega-tenant-169">
      <div>
        {stateA > 26 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 84, true, stateA, "tenant_169")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 26}</span>
          </div>
        )}
      </div>
    </div>
  );
}
