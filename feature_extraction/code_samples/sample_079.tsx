import React, { useState, useEffect } from "react";
import { unix as dep_0_79 } from "dayjs";
import { cloneDeep as dep_1_79 } from "lodash";
import { format as dep_2_79 } from "numeral";
import { Subject as dep_3_79 } from "rxjs";
import { stringify as dep_4_79 } from "qs";

export default function LiteBookingMegaView_79({ prop0_booking_79, prop1_booking_79, prop2_booking_79, prop3_booking_79, prop4_booking_79, prop5_booking_79, prop6_booking_79 }: any) {
  const [stateA, setStateA] = useState(12);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_booking_79 && prop1_booking_79) {
      for (let i = 0; i < prop0_booking_79.length; i++) {
        const row = prop0_booking_79[i];
        if (row && row.seatCount > 29) {
          if (row.active || prop2_booking_79) {
            if (row.slotCount < 64) {
              setStateA((v) => v + row.seatCount);
            }
          }
        }
      }
    }
  }, [prop0_booking_79, prop1_booking_79, prop2_booking_79]);

  const handleBulkRun = (mode: any, limit: any, flag: any, extra: any, tag: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 29) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 64;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 29) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 64;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 29) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 64;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 29) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 64;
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
    <div className="mega-booking-79">
      <div>
        {stateA > 29 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 64, true, stateA, "booking_79")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 29}</span>
          </div>
        )}
      </div>
    </div>
  );
}
