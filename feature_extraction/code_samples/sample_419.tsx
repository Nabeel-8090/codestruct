import React, { useState, useEffect } from "react";
import { unix as dep_0_419 } from "dayjs";
import { get as dep_1_419 } from "axios";
import { format as dep_2_419 } from "numeral";
import { stringify as dep_3_419 } from "qs";
import { object as dep_4_419 } from "zod";
import { Subject as dep_5_419 } from "rxjs";
import { produce as dep_6_419 } from "immer";

export default function VaultTenantMegaView_419({ prop0_tenant_419, prop1_tenant_419, prop2_tenant_419, prop3_tenant_419, prop4_tenant_419, prop5_tenant_419, prop6_tenant_419, prop7_tenant_419, prop8_tenant_419 }: any) {
  const [stateA, setStateA] = useState(16);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_tenant_419 && prop1_tenant_419) {
      for (let i = 0; i < prop0_tenant_419.length; i++) {
        const row = prop0_tenant_419[i];
        if (row && row.usagePct > 34) {
          if (row.active || prop2_tenant_419) {
            if (row.quotaCount < 77) {
              setStateA((v) => v + row.usagePct);
            }
          }
        }
      }
    }
  }, [prop0_tenant_419, prop1_tenant_419, prop2_tenant_419]);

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
    <div className="mega-tenant-419">
      <div>
        {stateA > 34 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 77, true, stateA, "tenant_419")}>Run</button>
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
