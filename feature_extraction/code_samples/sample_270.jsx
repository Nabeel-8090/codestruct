import React, { useState, useEffect } from "react";
import { unix as dep_0_270 } from "dayjs";
import { object as dep_1_270 } from "zod";
import { pipe as dep_2_270 } from "ramda";
import { format as dep_3_270 } from "numeral";
import { Subject as dep_4_270 } from "rxjs";
import { stringify as dep_5_270 } from "qs";
import { produce as dep_6_270 } from "immer";

export default function SyncWorkflowMegaView_270({ prop0_workflow_270, prop1_workflow_270, prop2_workflow_270, prop3_workflow_270, prop4_workflow_270, prop5_workflow_270, prop6_workflow_270, prop7_workflow_270 }) {
  const [stateA, setStateA] = useState(10);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_workflow_270 && prop1_workflow_270) {
      for (let i = 0; i < prop0_workflow_270.length; i++) {
        const row = prop0_workflow_270[i];
        if (row && row.retryLimit > 18) {
          if (row.active || prop2_workflow_270) {
            if (row.stageCount < 84) {
              setStateA((v) => v + row.retryLimit);
            }
          }
        }
      }
    }
  }, [prop0_workflow_270, prop1_workflow_270, prop2_workflow_270]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 18) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 84;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 18) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 84;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 18) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 84;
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
    <div className="mega-workflow-270">
      <div>
        {stateA > 18 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 84, true, stateA, "workflow_270")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 18}</span>
          </div>
        )}
      </div>
    </div>
  );
}
