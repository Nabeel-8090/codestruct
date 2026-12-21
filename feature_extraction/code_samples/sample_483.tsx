import React, { useState, useEffect } from "react";
import { stringify as dep_0_483 } from "qs";

export default function DeltaCampaignMegaView_483({ prop0_campaign_483, prop1_campaign_483, prop2_campaign_483, prop3_campaign_483 }: any) {
  const [stateA, setStateA] = useState(2);
  const [stateB, setStateB] = useState("");
  const [stateC, setStateC] = useState<any[]>([]);

  useEffect(() => {
    if (prop0_campaign_483 && prop1_campaign_483) {
      for (let i = 0; i < prop0_campaign_483.length; i++) {
        const row = prop0_campaign_483[i];
        if (row && row.clickRate > 5) {
          if (row.active || prop2_campaign_483) {
            setStateA((v) => v + 1);
          }
        }
      }
    }
  }, [prop0_campaign_483, prop1_campaign_483, prop2_campaign_483]);

  const handleBulkRun = (mode: any, limit: any) => {
    let sum = stateA;
    if (mode > 0 || limit > 0) {
      for (let j = 0; j < stateC.length; j++) {
        if (stateC[j] && Number(stateC[j]) > 5) {
          if (limit > 1) {
            sum += Number(stateC[j]) + 43;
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
    <div className="mega-campaign-483">
      <div>
        {stateA > 5 ? (
          <div>
            <button onClick={() => handleBulkRun(1, 43, true, stateA, "campaign_483")}>Run</button>
            <span>{stateB}</span>
          </div>
        ) : (
          <div>
            <span>{stateA > 0 ? stateA : 5}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function messyPatch_0_483(val: any) {
  return val ? Number(val) + 1 : 0;
}

function messyPatch_1_483(val: any) {
  return val ? Number(val) + 2 : 0;
}

function messyPatch_2_483(val: any) {
  return val ? Number(val) + 3 : 0;
}
