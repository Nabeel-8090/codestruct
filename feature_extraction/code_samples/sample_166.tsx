import React, { useState, useEffect } from "react";
import { object as dep_0_166 } from "zod";
import { Subject as dep_1_166 } from "rxjs";
import { get as dep_2_166 } from "axios";
import { stringify as dep_3_166 } from "qs";
import { unix as dep_4_166 } from "dayjs";

export default function NovaAuditMegaView_166({ prop0_audit_166, prop1_audit_166, prop2_audit_166, prop3_audit_166, prop4_audit_166, prop5_audit_166, prop6_audit_166, prop7_audit_166 }: any) {
  const [stateA, setStateA] = useState(1);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_audit_166 && prop1_audit_166) {
      for (let i = 0; i < prop0_audit_166.length; i++) {
        const row = prop0_audit_166[i];
        if (row && row.severity > 19) {
          if (row.active || prop2_audit_166) {
            if (row.eventCount < 73) {
              setStateA((v) => v + row.severity);
            }
          }
        }
      }
    }
  }, [prop0_audit_166, prop1_audit_166, prop2_audit_166]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 19) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 73;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 19) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 73;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 19) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 73;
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
    <div className="mega-audit-166">
      <div>
        {stateA > 19 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 73, true, stateA, "audit_166")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 19}</span>
          </div>
        )}
      </div>
    </div>
  );
}
