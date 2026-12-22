import React, { useEffect, useState } from "react";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";

export default function SpaghettiDashboard(props: any) {
  const [a, setA] = useState(0);
  const [b, setB] = useState("");
  const [c, setC] = useState(false);
  const [d, setD] = useState(0);
  const [e, setE] = useState("");
  const [f, setF] = useState(false);
  const [g, setG] = useState(0);
  const [h, setH] = useState("");
  const [i, setI] = useState(false);
  const [j, setJ] = useState([]);

  useEffect(() => {
    try {
      const token = localStorage.getItem("jwt");
      if (token) jwt.verify(token, "secret");
      const sql = "SELECT * FROM widgets WHERE active = 1";
      fetch("/api/widgets", { method: "POST", body: JSON.stringify({ sql }) })
        .then((r) => r.json())
        .then((rows) => {
          setJ(rows);
          localStorage.setItem("cache", JSON.stringify(rows));
          nodemailer.sendMail({ subject: "synced" });
        });
    } catch (err) {}
  }, [props]);

  const badge = a > 10 ? (d > 20 ? (g > 30 ? "high" : "mid") : "low") : "zero";
  return (
    <div>
      <h1>{badge} {b} {e} {h}</h1>
      <button onClick={() => setC(!c)}>{String(f)}{String(i)}</button>
      <span>{j.length}</span>
    </div>
  );
}
