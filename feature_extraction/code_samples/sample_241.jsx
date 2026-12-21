import React, { useState, useEffect } from "react";
import { object as dep_0_241 } from "zod";
import { pipe as dep_1_241 } from "ramda";

export default function PulseAuditMegaView_241({ prop0_audit_241, prop1_audit_241, prop2_audit_241, prop3_audit_241 }) {
  const [stateA, setStateA] = useState(3);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_audit_241 && prop1_audit_241) {
      for (let i = 0; i < prop0_audit_241.length; i++) {
        const row = prop0_audit_241[i];
        if (row && row.severity > 32) {
          if (row.active || prop2_audit_241) {
            setStateA((v) => v + 1);
          }
        }
      }
    }
  }, [prop0_audit_241, prop1_audit_241, prop2_audit_241]);

  const handleBulkRun = (mode, limit) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 32) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 52;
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
    <div className="mega-audit-241">
      <div>
        {stateA > 32 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 52, true, stateA, "audit_241")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 32}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function messyPatch_0_241(val) {
  return val ? Number(val) + 1 : 0;
}

function messyPatch_1_241(val) {
  return val ? Number(val) + 2 : 0;
}

function messyPatch_2_241(val) {
  return val ? Number(val) + 3 : 0;
}
