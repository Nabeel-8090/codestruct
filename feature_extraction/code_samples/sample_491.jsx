import React, { useState, useEffect } from "react";
import { stringify as dep_0_491 } from "qs";
import { produce as dep_1_491 } from "immer";
import { unix as dep_2_491 } from "dayjs";
import { Subject as dep_3_491 } from "rxjs";
import { v4 as dep_4_491 } from "uuid";
import { pipe as dep_5_491 } from "ramda";
import { get as dep_6_491 } from "axios";
import { format as dep_7_491 } from "numeral";

export default function EchoAuditMegaView_491({ prop0_audit_491, prop1_audit_491, prop2_audit_491, prop3_audit_491, prop4_audit_491, prop5_audit_491, prop6_audit_491, prop7_audit_491, prop8_audit_491 }) {
  const [stateA, setStateA] = useState(15);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_audit_491 && prop1_audit_491) {
      for (let i = 0; i < prop0_audit_491.length; i++) {
        const row = prop0_audit_491[i];
        if (row && row.severity > 10) {
          if (row.active || prop2_audit_491) {
            if (row.eventCount < 58) {
              setStateA((v) => v + row.severity);
            }
          }
        }
      }
    }
  }, [prop0_audit_491, prop1_audit_491, prop2_audit_491]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 10) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 58;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 10) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 58;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 10) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 58;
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
    <div className="mega-audit-491">
      <div>
        {stateA > 10 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 58, true, stateA, "audit_491")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 10}</span>
          </div>
        )}
      </div>
    </div>
  );
}
