import React, { useState, useEffect } from "react";
import { object as dep_0_193 } from "zod";
import { format as dep_1_193 } from "numeral";
import { stringify as dep_2_193 } from "qs";
import { v4 as dep_3_193 } from "uuid";
import { Subject as dep_4_193 } from "rxjs";
import { pipe as dep_5_193 } from "ramda";

export default function VertexProjectMegaView_193({ prop0_project_193, prop1_project_193, prop2_project_193, prop3_project_193, prop4_project_193, prop5_project_193, prop6_project_193, prop7_project_193, prop8_project_193, prop9_project_193 }: any) {
  const [stateA, setStateA] = useState(5);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_project_193 && prop1_project_193) {
      for (let i = 0; i < prop0_project_193.length; i++) {
        const row = prop0_project_193[i];
        if (row && row.hoursLogged > 26) {
          if (row.active || prop2_project_193) {
            if (row.milestoneCount < 87) {
              setStateA((v) => v + row.hoursLogged);
            }
          }
        }
      }
    }
  }, [prop0_project_193, prop1_project_193, prop2_project_193]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 26) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 87;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 26) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 87;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 26) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 87;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 26) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 87;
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
    <div className="mega-project-193">
      <div>
        {stateA > 26 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 87, true, stateA, "project_193")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 26}</span>
          </div>
        )}
      </div>
    </div>
  );
}
