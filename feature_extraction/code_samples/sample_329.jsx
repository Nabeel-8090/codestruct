import React, { useState, useEffect } from "react";
import { cloneDeep as dep_0_329 } from "lodash";
import { format as dep_1_329 } from "numeral";
import { object as dep_2_329 } from "zod";
import { get as dep_3_329 } from "axios";
import { v4 as dep_4_329 } from "uuid";

export default function EdgeBookingMegaView_329({ prop0_booking_329, prop1_booking_329, prop2_booking_329, prop3_booking_329, prop4_booking_329, prop5_booking_329, prop6_booking_329, prop7_booking_329, prop8_booking_329 }) {
  const [stateA, setStateA] = useState(4);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState([]);

  useEffect(() => {
    if (prop0_booking_329 && prop1_booking_329) {
      for (let i = 0; i < prop0_booking_329.length; i++) {
        const row = prop0_booking_329[i];
        if (row && row.seatCount > 33) {
          if (row.active || prop2_booking_329) {
            if (row.slotCount < 44) {
              setStateA((v) => v + row.seatCount);
            }
          }
        }
      }
    }
  }, [prop0_booking_329, prop1_booking_329, prop2_booking_329]);

  const handleBulkRun = (mode, limit, flag, extra, tag) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 33) {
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
        if (stateC[j] && Number(stateC[j]) > 33) {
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
        if (stateC[j] && Number(stateC[j]) > 33) {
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
        if (stateC[j] && Number(stateC[j]) > 33) {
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
    <div className="mega-booking-329">
      <div>
        {stateA > 33 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 44, true, stateA, "booking_329")}>Run</button>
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
