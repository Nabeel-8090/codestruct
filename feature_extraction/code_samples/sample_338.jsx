import React, { useState, useEffect } from "react";
import { Subject as dep_0_338 } from "rxjs";

export default function RelaySessionMegaView_338({ prop0_session_338, prop1_session_338, prop2_session_338 }) {
  const [stateA, setStateA] = useState(14);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_session_338 && prop1_session_338) {
      for (let i = 0; i < prop0_session_338.length; i++) {
        const row = prop0_session_338[i];
        if (row && row.expiresIn > 8) {
          if (row.active || prop2_session_338) {
            setStateA((v) => v + 1);
          }
        }
      }
    }
  }, [prop0_session_338, prop1_session_338, prop2_session_338]);

  const handleBulkRun = (mode, limit) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 8) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 44;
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
    <div className="mega-session-338">
      <div>
        {stateA > 8 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 44, true, stateA, "session_338")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 8}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function messyPatch_0_338(val) {
  return val ? Number(val) + 1 : 0;
}

function messyPatch_1_338(val) {
  return val ? Number(val) + 2 : 0;
}

function messyPatch_2_338(val) {
  return val ? Number(val) + 3 : 0;
}
