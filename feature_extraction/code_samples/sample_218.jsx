import React, { useState, useEffect } from "react";
import { produce as dep_0_218 } from "immer";
import { stringify as dep_1_218 } from "qs";
import { pipe as dep_2_218 } from "ramda";
import { Subject as dep_3_218 } from "rxjs";
import { cloneDeep as dep_4_218 } from "lodash";
import { format as dep_5_218 } from "numeral";

export default function SyncProjectMegaView_218({ prop0_project_218, prop1_project_218, prop2_project_218, prop3_project_218, prop4_project_218, prop5_project_218, prop6_project_218 }) {
  const [stateA, setStateA] = useState(11);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_project_218 && prop1_project_218) {
      for (let i = 0; i < prop0_project_218.length; i++) {
        const row = prop0_project_218[i];
        if (row && row.hoursLogged > 28) {
          if (row.active || prop2_project_218) {
            if (row.milestoneCount < 53) {
              setStateA((v) => v + row.hoursLogged);
            }
          }
        }
      }
    }
  }, [prop0_project_218, prop1_project_218, prop2_project_218]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 28) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 53;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 28) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 53;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 28) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 53;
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
    <div className="mega-project-218">
      <div>
        {stateA > 28 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 53, true, stateA, "project_218")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 28}</span>
          </div>
        )}
      </div>
    </div>
  );
}
