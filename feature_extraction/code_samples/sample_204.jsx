import React, { useState, useEffect } from "react";
import { unix as dep_0_204 } from "dayjs";
import { cloneDeep as dep_1_204 } from "lodash";
import { object as dep_2_204 } from "zod";
import { v4 as dep_3_204 } from "uuid";
import { format as dep_4_204 } from "numeral";
import { get as dep_5_204 } from "axios";
import { stringify as dep_6_204 } from "qs";

export default function EdgeBookingMegaView_204({ prop0_booking_204, prop1_booking_204, prop2_booking_204, prop3_booking_204, prop4_booking_204, prop5_booking_204, prop6_booking_204, prop7_booking_204, prop8_booking_204 }) {
  const [stateA, setStateA] = useState(5);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_booking_204 && prop1_booking_204) {
      for (let i = 0; i < prop0_booking_204.length; i++) {
        const row = prop0_booking_204[i];
        if (row && row.seatCount > 21) {
          if (row.active || prop2_booking_204) {
            if (row.slotCount < 48) {
              setStateA((v) => v + row.seatCount);
            }
          }
        }
      }
    }
  }, [prop0_booking_204, prop1_booking_204, prop2_booking_204]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 21) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 48;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 21) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 48;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 21) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 48;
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
    <div className="mega-booking-204">
      <div>
        {stateA > 21 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 48, true, stateA, "booking_204")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 21}</span>
          </div>
        )}
      </div>
    </div>
  );
}
