import React, { useState, useEffect } from "react";
import { Subject as dep_0_366 } from "rxjs";
import { get as dep_1_366 } from "axios";
import { produce as dep_2_366 } from "immer";
import { format as dep_3_366 } from "numeral";
import { v4 as dep_4_366 } from "uuid";
import { cloneDeep as dep_5_366 } from "lodash";
import { pipe as dep_6_366 } from "ramda";
import { object as dep_7_366 } from "zod";

export default function BeaconAuditMegaView_366({ prop0_audit_366, prop1_audit_366, prop2_audit_366, prop3_audit_366, prop4_audit_366, prop5_audit_366, prop6_audit_366 }) {
  const [stateA, setStateA] = useState(16);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_audit_366 && prop1_audit_366) {
      for (let i = 0; i < prop0_audit_366.length; i++) {
        const row = prop0_audit_366[i];
        if (row && row.severity > 6) {
          if (row.active || prop2_audit_366) {
            if (row.eventCount < 72) {
              setStateA((v) => v + row.severity);
            }
          }
        }
      }
    }
  }, [prop0_audit_366, prop1_audit_366, prop2_audit_366]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 6) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 72;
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
            sum += Number(stateC[j]) + 72;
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
    <div className="mega-audit-366">
      <div>
        {stateA > 6 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 72, true, stateA, "audit_366")}>Run</button>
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
