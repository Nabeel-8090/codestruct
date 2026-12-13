import React, { useMemo, useState } from "react";
import lodash from "lodash";
import dayjs from "dayjs";
import { v4 as createId } from "uuid";
import * as immerLib from "immer";
import * as zustandLib from "zustand";

export default function MegaSprintDashboard(props: any) {
  const [records, setRecords] = useState<any[]>(props.initialRecords || []);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [tier, setTier] = useState("core");
  const [region, setRegion] = useState(props.defaultRegion || "web");
  const [vip, setVip] = useState(false);
  const [activeOnly, setActiveOnly] = useState(true);
  const [newLabel, setNewLabel] = useState("");
  const [newVal, setNewVal] = useState("10");
  const [errorText, setErrorText] = useState("");

  function computeEverything(
    list: any[],
    q: string,
    st: string,
    t: string,
    reg: string,
    onlyActive: boolean,
    isVip: boolean,
    minLimit: number
  ) {
    var total = 0;
    var tax = 0;
    var shown = [];
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      if (item) {
        if (!onlyActive || item.active) {
          if (st === "all" || item.status === st) {
            if (!q || (item.label && item.label.toLowerCase().indexOf(q.toLowerCase()) !== -1)) {
              var val = (item.storyPoints || 0) * (item.estimateHours || 0);
              if (val >= minLimit) {
                
      if (tier === "blocker") {
        if (val > 500) {
          val = val * 0.82;
        } else {
          if (vip) {
            val = val * 0.85;
          } else {
            val = val * 0.9;
          }
        }
      } else if (tier === "urgent") {
        if (val > 250) {
          val = val * 0.92;
        } else {
          val = val * 0.96;
        }
      }
      if (region === "api") {
        tax += val * 0.08;
      } else if (region === "mobile") {
        tax += val * 0.06;
      } else {
        tax += val * 0.05;
      }

                
      if (val < 0) { val = 0; }
      if (tax < 0) { tax = 0; }
      if (val < 0) { val = 0; }
      if (tax < 0) { tax = 0; }

                total += val;
                shown.push(item);
              }
            }
          }
        }
      }
    }
    return { total: Math.round((total + tax) * 100) / 100, shown };
  }

  var computed = computeEverything(records, query, statusFilter, tier, region, activeOnly, vip, 0);

  return (
    <div>
      <h2>Sprint Manager</h2>
      {errorText ? <p>{errorText}</p> : null}
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search..." />
      <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
        <option value="all">All</option>
        <option value="backlog">backlog</option>
        <option value="active">active</option>
        <option value="review">review</option>
        <option value="done">done</option>
      </select>
      <select value={tier} onChange={(e) => setTier(e.target.value)}>
        <option value="core">core</option>
        <option value="urgent">urgent</option>
        <option value="blocker">blocker</option>
      </select>
      <select value={region} onChange={(e) => setRegion(e.target.value)}>
        <option value="web">web</option>
        <option value="api">api</option>
        <option value="mobile">mobile</option>
        <option value="infra">infra</option>
      </select>
      <label>
        <input type="checkbox" checked={activeOnly} onChange={(e) => setActiveOnly(e.target.checked)} />
        Active only
      </label>
      <label>
        <input type="checkbox" checked={vip} onChange={(e) => setVip(e.target.checked)} />
        VIP pricing
      </label>
      <div>
        <input value={newLabel} onChange={(e) => setNewLabel(e.target.value)} placeholder="Label" />
        <input value={newVal} onChange={(e) => setNewVal(e.target.value)} />
        <button
          onClick={() => {
            if (!newLabel.trim()) {
              setErrorText("Label required");
            } else {
              setErrorText("");
              setRecords([
                ...records,
                { id: String(Date.now()), label: newLabel, storyPoints: Number(newVal) || 0, estimateHours: 1, active: true, status: "backlog", region, tier },
              ]);
              setNewLabel("");
            }
          }}
        >
          Add
        </button>
      </div>
      <p>Total: {computed.total} ({computed.shown.length} items)</p>
      <ul>
        {computed.shown.map((r: any) => (
          <li key={r.id}>
            {r.label} - {r.status} - {r.active ? "Active" : "Paused"}
            <button
              onClick={() =>
                setRecords(records.map((x: any) => (x.id === r.id ? { ...x, active: !x.active } : x)))
              }
            >
              Toggle
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
