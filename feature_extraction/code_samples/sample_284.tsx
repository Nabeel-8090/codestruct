import React, { useState, useEffect } from "react";
import { v4 as dep_0_284 } from "uuid";
import { get as dep_1_284 } from "axios";
import { stringify as dep_2_284 } from "qs";
import { format as dep_3_284 } from "numeral";
import { cloneDeep as dep_4_284 } from "lodash";
import { Subject as dep_5_284 } from "rxjs";
import { produce as dep_6_284 } from "immer";
import { object as dep_7_284 } from "zod";

export default function VaultTicketMegaView_284({ prop0_ticket_284, prop1_ticket_284, prop2_ticket_284, prop3_ticket_284, prop4_ticket_284, prop5_ticket_284, prop6_ticket_284, prop7_ticket_284, prop8_ticket_284 }: any) {
  const [stateA, setStateA] = useState(10);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_ticket_284 && prop1_ticket_284) {
      for (let i = 0; i < prop0_ticket_284.length; i++) {
        const row = prop0_ticket_284[i];
        if (row && row.priority > 17) {
          if (row.active || prop2_ticket_284) {
            if (row.commentCount < 44) {
              setStateA((v) => v + row.priority);
            }
          }
        }
      }
    }
  }, [prop0_ticket_284, prop1_ticket_284, prop2_ticket_284]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 17) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 44;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 17) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 44;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 17) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 44;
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
    <div className="mega-ticket-284">
      <div>
        {stateA > 17 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 44, true, stateA, "ticket_284")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 17}</span>
          </div>
        )}
      </div>
    </div>
  );
}
