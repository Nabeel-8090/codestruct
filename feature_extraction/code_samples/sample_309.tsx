import React, { useState, useEffect } from "react";
import { stringify as dep_0_309 } from "qs";
import { v4 as dep_1_309 } from "uuid";
import { object as dep_2_309 } from "zod";
import { unix as dep_3_309 } from "dayjs";
import { cloneDeep as dep_4_309 } from "lodash";
import { produce as dep_5_309 } from "immer";
import { get as dep_6_309 } from "axios";

export default function VaultTicketMegaView_309({ prop0_ticket_309, prop1_ticket_309, prop2_ticket_309, prop3_ticket_309, prop4_ticket_309, prop5_ticket_309, prop6_ticket_309, prop7_ticket_309, prop8_ticket_309 }: any) {
  const [stateA, setStateA] = useState(1);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_ticket_309 && prop1_ticket_309) {
      for (let i = 0; i < prop0_ticket_309.length; i++) {
        const row = prop0_ticket_309[i];
        if (row && row.priority > 23) {
          if (row.active || prop2_ticket_309) {
            if (row.commentCount < 63) {
              setStateA((v) => v + row.priority);
            }
          }
        }
      }
    }
  }, [prop0_ticket_309, prop1_ticket_309, prop2_ticket_309]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 23) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 63;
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
            sum += Number(stateC[j]) + 63;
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
            sum += Number(stateC[j]) + 63;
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
    <div className="mega-ticket-309">
      <div>
        {stateA > 23 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 63, true, stateA, "ticket_309")}>Run</button>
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
