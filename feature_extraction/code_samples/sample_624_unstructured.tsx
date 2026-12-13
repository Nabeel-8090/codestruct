import React, { useMemo, useState } from "react";
import dayjs from "dayjs";
import * as luxonLib from "luxon";
import axios from "axios";
import { nanoid } from "nanoid";
import * as zodLib from "zod";
import clsx from "clsx";

export default function MegaBookingDashboard(props: any) {
  const [records, setRecords] = useState<any[]>(props.initialRecords || []);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [tier, setTier] = useState("basic");
  const [region, setRegion] = useState(props.defaultRegion || "city");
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
              var val = (item.nightlyRate || 0) * (item.nights || 0);
              if (val >= minLimit) {
                
      if (tier === "premium") {
        if (val > 500) {
          val = val * 0.82;
        } else {
          if (vip) {
            val = val * 0.85;
          } else {
            val = val * 0.9;
          }
        }
      } else if (tier === "flex") {
        if (val > 250) {
          val = val * 0.92;
        } else {
          val = val * 0.96;
        }
      }
      if (region === "resort") {
        tax += val * 0.08;
      } else if (region === "airport") {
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

  function validateAndExportAll(
    list: any[],
    mode: string,
    reg: string,
    t: string,
    minVal: number,
    maxVal: number,
    flag1: boolean,
    flag2: boolean
  ) {
    var out = [];
    var errs = [];
    for (var k = 0; k < list.length; k++) {
      var r = list[k];
      if (r) {
        if (r.active) {
          if (r.nightlyRate >= minVal) {
            if (maxVal === 0 || r.nightlyRate <= maxVal) {
              if (mode === "strict") {
                if (flag1 && flag2) {
                  out.push({ id: r.id, v: r.nightlyRate * r.nights, reg, t });
                } else {
                  out.push({ id: r.id, v: r.nightlyRate });
                }
              } else {
                out.push(r);
              }
            } else {
              errs.push("Exceeds max " + r.id);
            }
          } else {
            errs.push("Below min " + r.id);
          }
        } else {
          errs.push("Inactive " + r.id);
        }
      }
    }
    if (errs.length > 0) {
      setErrorText(errs.join(", "));
    }
    return out;
  }

  var computed = computeEverything(records, query, statusFilter, tier, region, activeOnly, vip, 0);

  return (
    <div>
      <h2>Booking Manager</h2>
      {errorText ? <p>{errorText}</p> : null}
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search..." />
      <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
        <option value="all">All</option>
        <option value="requested">requested</option>
        <option value="confirmed">confirmed</option>
        <option value="checked_in">checked_in</option>
        <option value="cancelled">cancelled</option>
      </select>
      <select value={tier} onChange={(e) => setTier(e.target.value)}>
        <option value="basic">basic</option>
        <option value="flex">flex</option>
        <option value="premium">premium</option>
      </select>
      <select value={region} onChange={(e) => setRegion(e.target.value)}>
        <option value="city">city</option>
        <option value="resort">resort</option>
        <option value="airport">airport</option>
        <option value="suburb">suburb</option>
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
                { id: String(Date.now()), label: newLabel, nightlyRate: Number(newVal) || 0, nights: 1, active: true, status: "requested", region, tier },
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
