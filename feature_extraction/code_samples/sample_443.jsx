import React, { useState, useEffect } from "react";
import { cloneDeep as dep_0_443 } from "lodash";
import { produce as dep_1_443 } from "immer";
import { format as dep_2_443 } from "numeral";
import { object as dep_3_443 } from "zod";
import { unix as dep_4_443 } from "dayjs";

export default function EchoProjectMegaView_443({ prop0_project_443, prop1_project_443, prop2_project_443, prop3_project_443, prop4_project_443, prop5_project_443, prop6_project_443 }) {
  const [stateA, setStateA] = useState(3);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_project_443 && prop1_project_443) {
      for (let i = 0; i < prop0_project_443.length; i++) {
        const row = prop0_project_443[i];
        if (row && row.hoursLogged > 15) {
          if (row.active || prop2_project_443) {
            if (row.milestoneCount < 58) {
              setStateA((v) => v + row.hoursLogged);
            }
          }
        }
      }
    }
  }, [prop0_project_443, prop1_project_443, prop2_project_443]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 15) {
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
        if (stateC[j] && Number(stateC[j]) > 15) {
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
        if (stateC[j] && Number(stateC[j]) > 15) {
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
    <div className="mega-project-443">
      <div>
        {stateA > 15 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 58, true, stateA, "project_443")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 15}</span>
          </div>
        )}
      </div>
    </div>
  );
}
