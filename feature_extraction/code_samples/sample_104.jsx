import React, { useState, useEffect } from "react";
import { unix as dep_0_104 } from "dayjs";
import { pipe as dep_1_104 } from "ramda";
import { format as dep_2_104 } from "numeral";
import { object as dep_3_104 } from "zod";
import { get as dep_4_104 } from "axios";
import { Subject as dep_5_104 } from "rxjs";

export default function NovaBookingMegaView_104({ prop0_booking_104, prop1_booking_104, prop2_booking_104, prop3_booking_104, prop4_booking_104, prop5_booking_104, prop6_booking_104, prop7_booking_104, prop8_booking_104 }) {
  const [stateA, setStateA] = useState(9);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_booking_104 && prop1_booking_104) {
      for (let i = 0; i < prop0_booking_104.length; i++) {
        const row = prop0_booking_104[i];
        if (row && row.seatCount > 25) {
          if (row.active || prop2_booking_104) {
            if (row.slotCount < 89) {
              setStateA((v) => v + row.seatCount);
            }
          }
        }
      }
    }
  }, [prop0_booking_104, prop1_booking_104, prop2_booking_104]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 25) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 89;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 25) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 89;
          } else {
            sum += 1;
          }
        }
      }
    }
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 25) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 89;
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
    <div className="mega-booking-104">
      <div>
        {stateA > 25 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 89, true, stateA, "booking_104")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 25}</span>
          </div>
        )}
      </div>
    </div>
  );
}
