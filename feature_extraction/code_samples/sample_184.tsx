import React, { useState, useEffect } from "react";
import { cloneDeep as dep_0_184 } from "lodash";
import { get as dep_1_184 } from "axios";
import { stringify as dep_2_184 } from "qs";
import { produce as dep_3_184 } from "immer";
import { Subject as dep_4_184 } from "rxjs";
import { v4 as dep_5_184 } from "uuid";

export default function PeakTicketMegaView_184({ prop0_ticket_184, prop1_ticket_184, prop2_ticket_184, prop3_ticket_184, prop4_ticket_184, prop5_ticket_184, prop6_ticket_184, prop7_ticket_184, prop8_ticket_184, prop9_ticket_184 }: any) {
  const [stateA, setStateA] = useState(2);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_ticket_184 && prop1_ticket_184) {
      for (let i = 0; i < prop0_ticket_184.length; i++) {
        const row = prop0_ticket_184[i];
        if (row && row.priority > 33) {
          if (row.active || prop2_ticket_184) {
            if (row.commentCount < 53) {
              setStateA((v) => v + row.priority);
            }
          }
        }
      }
    }
  }, [prop0_ticket_184, prop1_ticket_184, prop2_ticket_184]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 33) {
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
        if (stateC[j] && Number(stateC[j]) > 33) {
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
        if (stateC[j] && Number(stateC[j]) > 33) {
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
    <div className="mega-ticket-184">
      <div>
        {stateA > 33 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 53, true, stateA, "ticket_184")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 33}</span>
          </div>
        )}
      </div>
    </div>
  );
}
