import React, { useState } from "react";
import { Plus } from "lucide-react";
import api from "../api/client.js";

const todayStr = () => new Date().toISOString().slice(0, 10);
const nowStr = () => new Date().toTimeString().slice(0, 5);

export default function ManualFillForm({ onAdded }) {
  const [contract, setContract] = useState("");
  const [side, setSide] = useState("B");
  const [qty, setQty] = useState("");
  const [price, setPrice] = useState("");
  const [date, setDate] = useState(todayStr());
  const [time, setTime] = useState(nowStr());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api.post("/fills", { contract, side, qty, price, date, time });
      setContract("");
      setQty("");
      setPrice("");
      setTime(nowStr());
      onAdded?.();
    } catch (err) {
      setError(err.response?.data?.error?.message || "Couldn't add that fill.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="panel" style={{ padding: "14px 16px", marginBottom: 18 }}>
      <div className="label" style={{ marginBottom: 10 }}>Add a fill</div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "flex-end" }}>
        <Field label="Contract" style={{ minWidth: 140, flex: "1 1 140px" }}>
          <input className="input mono" required placeholder="e.g. IR Sep27" value={contract} onChange={(e) => setContract(e.target.value)} />
        </Field>
        <Field label="Side" style={{ width: 100 }}>
          <select className="input mono" value={side} onChange={(e) => setSide(e.target.value)}>
            <option value="B">Buy</option>
            <option value="S">Sell</option>
          </select>
        </Field>
        <Field label="Qty" style={{ width: 90 }}>
          <input className="input mono" required type="number" min="0" step="1" value={qty} onChange={(e) => setQty(e.target.value)} />
        </Field>
        <Field label="Price" style={{ width: 110 }}>
          <input className="input mono" required type="number" step="any" value={price} onChange={(e) => setPrice(e.target.value)} />
        </Field>
        <Field label="Date" style={{ width: 150 }}>
          <input className="input mono" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
        <Field label="Time" style={{ width: 110 }}>
          <input className="input mono" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        </Field>
        <button className="btn btn-primary" type="submit" disabled={busy} style={{ height: 37 }}>
          <Plus size={13} /> {busy ? "Adding…" : "Add fill"}
        </button>
      </div>
      {error && <div className="mono" style={{ color: "var(--red)", fontSize: 12, marginTop: 8 }}>{error}</div>}
    </form>
  );
}

function Field({ label, children, style }) {
  return (
    <div style={style}>
      <div className="label" style={{ marginBottom: 5, fontSize: 10 }}>{label}</div>
      {children}
    </div>
  );
}
