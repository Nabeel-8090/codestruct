import React, { useState, useEffect } from "react";
import { Subject as dep_0_113 } from "rxjs";
import { get as dep_1_113 } from "axios";
import { object as dep_2_113 } from "zod";
import { format as dep_3_113 } from "numeral";
import { pipe as dep_4_113 } from "ramda";
import { produce as dep_5_113 } from "immer";

export default function PrimeSessionMegaView_113({ prop0_session_113, prop1_session_113, prop2_session_113, prop3_session_113, prop4_session_113, prop5_session_113, prop6_session_113, prop7_session_113, prop8_session_113, prop9_session_113 }: any) {
  const [stateA, setStateA] = useState(1);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_session_113 && prop1_session_113) {
      for (let i = 0; i < prop0_session_113.length; i++) {
        const row = prop0_session_113[i];
        if (row && row.expiresIn > 17) {
          if (row.active || prop2_session_113) {
            if (row.tokenCount < 57) {
              setStateA((v) => v + row.expiresIn);
            }
          }
        }
      }
    }
  }, [prop0_session_113, prop1_session_113, prop2_session_113]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 17) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 57;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 17) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 57;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 17) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 57;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 17) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 57;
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
    <div className="mega-session-113">
      <div>
        {stateA > 17 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 57, true, stateA, "session_113")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 17}</span>
          </div>
        )}
      </div>
    </div>
  );
}
