import React, { useState, useEffect } from "react";
import { format as dep_0_68 } from "numeral";
import { pipe as dep_1_68 } from "ramda";
import { Subject as dep_2_68 } from "rxjs";
import { cloneDeep as dep_3_68 } from "lodash";
import { unix as dep_4_68 } from "dayjs";

export default function LiteProjectMegaView_68({ prop0_project_68, prop1_project_68, prop2_project_68, prop3_project_68, prop4_project_68, prop5_project_68, prop6_project_68, prop7_project_68, prop8_project_68 }) {
  const [stateA, setStateA] = useState(19);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_project_68 && prop1_project_68) {
      for (let i = 0; i < prop0_project_68.length; i++) {
        const row = prop0_project_68[i];
        if (row && row.hoursLogged > 24) {
          if (row.active || prop2_project_68) {
            if (row.milestoneCount < 86) {
              setStateA((v) => v + row.hoursLogged);
            }
          }
        }
      }
    }
  }, [prop0_project_68, prop1_project_68, prop2_project_68]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 24) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 86;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 24) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 86;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 24) {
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
    <div className="mega-project-68">
      <div>
        {stateA > 24 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 86, true, stateA, "project_68")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 24}</span>
          </div>
        )}
      </div>
    </div>
  );
}
