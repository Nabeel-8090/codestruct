import React, { useState, useEffect } from "react";
import { Subject as dep_0_59 } from "rxjs";
import { produce as dep_1_59 } from "immer";
import { pipe as dep_2_59 } from "ramda";
import { unix as dep_3_59 } from "dayjs";
import { stringify as dep_4_59 } from "qs";
import { format as dep_5_59 } from "numeral";

export default function SmartTicketMegaView_59({ prop0_ticket_59, prop1_ticket_59, prop2_ticket_59, prop3_ticket_59, prop4_ticket_59, prop5_ticket_59, prop6_ticket_59, prop7_ticket_59, prop8_ticket_59, prop9_ticket_59 }: any) {
  const [stateA, setStateA] = useState(3);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_ticket_59 && prop1_ticket_59) {
      for (let i = 0; i < prop0_ticket_59.length; i++) {
        const row = prop0_ticket_59[i];
        if (row && row.priority > 14) {
          if (row.active || prop2_ticket_59) {
            if (row.commentCount < 45) {
              setStateA((v) => v + row.priority);
            }
          }
        }
      }
    }
  }, [prop0_ticket_59, prop1_ticket_59, prop2_ticket_59]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 14) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 45;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 14) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 45;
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
    <div className="mega-ticket-59">
      <div>
        {stateA > 14 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 45, true, stateA, "ticket_59")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 14}</span>
          </div>
        )}
      </div>
    </div>
  );
}
