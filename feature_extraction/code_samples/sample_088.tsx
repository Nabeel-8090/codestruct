import React, { useState, useEffect } from "react";
import { v4 as dep_0_88 } from "uuid";
import { object as dep_1_88 } from "zod";
import { format as dep_2_88 } from "numeral";
import { stringify as dep_3_88 } from "qs";
import { unix as dep_4_88 } from "dayjs";

export default function NovaSessionMegaView_88({ prop0_session_88, prop1_session_88, prop2_session_88, prop3_session_88, prop4_session_88, prop5_session_88, prop6_session_88, prop7_session_88, prop8_session_88, prop9_session_88 }: any) {
  const [stateA, setStateA] = useState(1);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_session_88 && prop1_session_88) {
      for (let i = 0; i < prop0_session_88.length; i++) {
        const row = prop0_session_88[i];
        if (row && row.expiresIn > 23) {
          if (row.active || prop2_session_88) {
            if (row.tokenCount < 64) {
              setStateA((v) => v + row.expiresIn);
            }
          }
        }
      }
    }
  }, [prop0_session_88, prop1_session_88, prop2_session_88]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 23) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 64;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 23) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 64;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 23) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 64;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 23) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 64;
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
    <div className="mega-session-88">
      <div>
        {stateA > 23 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 64, true, stateA, "session_88")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 23}</span>
          </div>
        )}
      </div>
    </div>
  );
}
