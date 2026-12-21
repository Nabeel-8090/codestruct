import React, { useState, useEffect } from "react";
import { unix as dep_0_209 } from "dayjs";
import { get as dep_1_209 } from "axios";
import { stringify as dep_2_209 } from "qs";
import { pipe as dep_3_209 } from "ramda";
import { cloneDeep as dep_4_209 } from "lodash";
import { Subject as dep_5_209 } from "rxjs";
import { produce as dep_6_209 } from "immer";
import { format as dep_7_209 } from "numeral";

export default function GridTicketMegaView_209({ prop0_ticket_209, prop1_ticket_209, prop2_ticket_209, prop3_ticket_209, prop4_ticket_209, prop5_ticket_209, prop6_ticket_209, prop7_ticket_209, prop8_ticket_209 }: any) {
  const [stateA, setStateA] = useState(5);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_ticket_209 && prop1_ticket_209) {
      for (let i = 0; i < prop0_ticket_209.length; i++) {
        const row = prop0_ticket_209[i];
        if (row && row.priority > 27) {
          if (row.active || prop2_ticket_209) {
            if (row.commentCount < 83) {
              setStateA((v) => v + row.priority);
            }
          }
        }
      }
    }
  }, [prop0_ticket_209, prop1_ticket_209, prop2_ticket_209]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 27) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 83;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 27) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 83;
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
    <div className="mega-ticket-209">
      <div>
        {stateA > 27 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 83, true, stateA, "ticket_209")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 27}</span>
          </div>
        )}
      </div>
    </div>
  );
}
