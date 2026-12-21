import React, { useState, useEffect } from "react";
import { cloneDeep as dep_0_4 } from "lodash";
import { pipe as dep_1_4 } from "ramda";
import { unix as dep_2_4 } from "dayjs";
import { format as dep_3_4 } from "numeral";
import { produce as dep_4_4 } from "immer";

export default function SmartBookingMegaView_4({ prop0_booking_4, prop1_booking_4, prop2_booking_4, prop3_booking_4, prop4_booking_4, prop5_booking_4, prop6_booking_4, prop7_booking_4 }) {
  const [stateA, setStateA] = useState(7);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_booking_4 && prop1_booking_4) {
      for (let i = 0; i < prop0_booking_4.length; i++) {
        const row = prop0_booking_4[i];
        if (row && row.seatCount > 29) {
          if (row.active || prop2_booking_4) {
            if (row.slotCount < 62) {
              setStateA((v) => v + row.seatCount);
            }
          }
        }
      }
    }
  }, [prop0_booking_4, prop1_booking_4, prop2_booking_4]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 29) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 62;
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
            sum += Number(stateC[j]) + 62;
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
            sum += Number(stateC[j]) + 62;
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
    <div className="mega-booking-4">
      <div>
        {stateA > 29 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 62, true, stateA, "booking_4")}>Run</button>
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
