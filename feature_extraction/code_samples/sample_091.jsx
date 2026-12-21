import React, { useState, useEffect } from "react";
import { v4 as dep_0_91 } from "uuid";
import { format as dep_1_91 } from "numeral";

export default function LiteAuditMegaView_91({ prop0_audit_91, prop1_audit_91, prop2_audit_91 }) {
  const [stateA, setStateA] = useState(10);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_audit_91 && prop1_audit_91) {
      for (let i = 0; i < prop0_audit_91.length; i++) {
        const row = prop0_audit_91[i];
        if (row && row.severity > 10) {
          if (row.active || prop2_audit_91) {
            setStateA((v) => v + 1);
          }
        }
      }
    }
  }, [prop0_audit_91, prop1_audit_91, prop2_audit_91]);

  const handleBulkRun = (mode, limit) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 10) {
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
    <div className="mega-audit-91">
      <div>
        {stateA > 10 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 86, true, stateA, "audit_91")}>Run</button>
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

function messyPatch_0_91(val) {
  return val ? Number(val) + 1 : 0;
}

function messyPatch_1_91(val) {
  return val ? Number(val) + 2 : 0;
}

function messyPatch_2_91(val) {
  return val ? Number(val) + 3 : 0;
}
