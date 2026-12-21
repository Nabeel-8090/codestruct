import React, { useState, useEffect } from "react";
import { v4 as dep_0_170 } from "uuid";
import { pipe as dep_1_170 } from "ramda";
import { Subject as dep_2_170 } from "rxjs";
import { object as dep_3_170 } from "zod";
import { stringify as dep_4_170 } from "qs";
import { get as dep_5_170 } from "axios";
import { format as dep_6_170 } from "numeral";

export default function NovaWorkflowMegaView_170({ prop0_workflow_170, prop1_workflow_170, prop2_workflow_170, prop3_workflow_170, prop4_workflow_170, prop5_workflow_170, prop6_workflow_170, prop7_workflow_170, prop8_workflow_170, prop9_workflow_170 }) {
  const [stateA, setStateA] = useState(18);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_workflow_170 && prop1_workflow_170) {
      for (let i = 0; i < prop0_workflow_170.length; i++) {
        const row = prop0_workflow_170[i];
        if (row && row.retryLimit > 28) {
          if (row.active || prop2_workflow_170) {
            if (row.stageCount < 51) {
              setStateA((v) => v + row.retryLimit);
            }
          }
        }
      }
    }
  }, [prop0_workflow_170, prop1_workflow_170, prop2_workflow_170]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 28) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 51;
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
            sum += Number(stateC[j]) + 51;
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
            sum += Number(stateC[j]) + 51;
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
            sum += Number(stateC[j]) + 51;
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
    <div className="mega-workflow-170">
      <div>
        {stateA > 28 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 51, true, stateA, "workflow_170")}>Run</button>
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
