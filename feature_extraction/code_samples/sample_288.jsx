import React, { useState, useEffect } from "react";
import { stringify as dep_0_288 } from "qs";
import { Subject as dep_1_288 } from "rxjs";
import { object as dep_2_288 } from "zod";
import { v4 as dep_3_288 } from "uuid";
import { get as dep_4_288 } from "axios";

export default function EdgeSessionMegaView_288({ prop0_session_288, prop1_session_288, prop2_session_288, prop3_session_288, prop4_session_288, prop5_session_288, prop6_session_288, prop7_session_288, prop8_session_288 }) {
  const [stateA, setStateA] = useState(3);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_session_288 && prop1_session_288) {
      for (let i = 0; i < prop0_session_288.length; i++) {
        const row = prop0_session_288[i];
        if (row && row.expiresIn > 21) {
          if (row.active || prop2_session_288) {
            if (row.tokenCount < 74) {
              setStateA((v) => v + row.expiresIn);
            }
          }
        }
      }
    }
  }, [prop0_session_288, prop1_session_288, prop2_session_288]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 21) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 74;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 21) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 74;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 21) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 74;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 21) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 74;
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
    <div className="mega-session-288">
      <div>
        {stateA > 21 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 74, true, stateA, "session_288")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 21}</span>
          </div>
        )}
      </div>
    </div>
  );
}
