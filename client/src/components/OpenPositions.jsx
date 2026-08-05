import React, { useState } from "react";
import { TrendingUp, TrendingDown, Info } from "lucide-react";
import api from "../api/client.js";
import { fmtMoney, fmtNum } from "../utils/format.js";

export default function OpenPositions({ positions, totalUnrealized, onPriceChanged }) {
  const [edits, setEdits] = useState({});
  const [saving, setSaving] = useState(null);

  if (!positions.length) return null;

  const savePrice = async (prefix) => {
    const val = edits[prefix];
    if (val === undefined || val === "") return;
    setSaving(prefix);
    try {
      await api.put("/prices", { prefix, price: Number(val) });
      onPriceChanged?.();
    } finally {
      setSaving(null);
    }
  };

  return (
    <div className="panel" style={{ marginBottom: 18, overflow: "hidden" }}>
      <div
        style={{
          padding: "12px 14px",
          borderBottom: "1px solid var(--border)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 8,
        }}
      >
        <span className="label">Open Positions ({positions.length})</span>
        <span className="mono" style={{ fontSize: 13, fontWeight: 700, color: totalUnrealized >= 0 ? "var(--green)" : "var(--red)" }}>
          Unrealized: {fmtMoney(totalUnrealized)}
        </span>
      </div>

      <div
        style={{
          padding: "8px 14px",
          fontSize: 11.5,
          color: "var(--text-faint)",
          display: "flex",
          gap: 6,
          borderBottom: "1px solid var(--border-soft)",
        }}
      >
        <Info size={13} style={{ flexShrink: 0, marginTop: 1 }} />
        <span>Live prices are entered manually below until your market-data API is connected.</span>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table className="mono" style={{ fontSize: 12.5 }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border)" }}>
              {["Contract", "Side", "Qty", "Avg Entry", "Live Price", "Unrealized P&L"].map((h) => (
                <th key={h} style={{ padding: "8px 12px", color: "var(--text-faint)", fontSize: 11, fontWeight: 600, textTransform: "uppercase" }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {positions.map((p) => (
              <tr key={p.contract} className="row-hover" style={{ borderBottom: "1px solid var(--border-soft)" }}>
                <td style={{ padding: "8px 12px" }}>{p.contract}</td>
                <td style={{ padding: "8px 12px" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 3, color: p.side === "Long" ? "var(--green)" : "var(--red)", fontWeight: 600 }}>
                    {p.side === "Long" ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                    {p.side}
                  </span>
                </td>
                <td style={{ padding: "8px 12px", color: "var(--text-dim)" }}>{p.qty}</td>
                <td style={{ padding: "8px 12px", color: "var(--text-dim)" }}>{fmtNum(p.avgEntryPrice, 3)}</td>
                <td style={{ padding: "8px 12px" }}>
                  <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
                    <input
                      className="input mono"
                      style={{ width: 90, padding: "5px 7px", fontSize: 12 }}
                      type="number"
                      step="any"
                      placeholder={p.livePrice !== null ? String(p.livePrice) : "—"}
                      value={edits[p.prefix] ?? ""}
                      onChange={(e) => setEdits((prev) => ({ ...prev, [p.prefix]: e.target.value }))}
                      onKeyDown={(e) => e.key === "Enter" && savePrice(p.prefix)}
                    />
                    <button
                      className="btn"
                      style={{ padding: "5px 9px", fontSize: 11 }}
                      onClick={() => savePrice(p.prefix)}
                      disabled={saving === p.prefix}
                    >
                      Set
                    </button>
                  </div>
                </td>
                <td style={{ padding: "8px 12px", fontWeight: 700, color: p.unrealizedPnl === null ? "var(--text-faint)" : p.unrealizedPnl >= 0 ? "var(--green)" : "var(--red)" }}>
                  {p.unrealizedPnl === null ? "set price" : fmtMoney(p.unrealizedPnl)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
