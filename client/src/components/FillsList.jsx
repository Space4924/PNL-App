import React, { useState } from "react";
import { Trash2, ChevronDown, ChevronUp } from "lucide-react";
import api from "../api/client.js";
import { fmtNum } from "../utils/format.js";

export default function FillsList({ fills, onChanged }) {
  const [open, setOpen] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const sorted = [...fills].sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));

  const remove = async (id) => {
    setDeletingId(id);
    try {
      await api.delete(`/fills/${id}`);
      onChanged?.();
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="panel" style={{ marginBottom: 18, overflow: "hidden" }}>
      <button
        onClick={() => setOpen((o) => !o)}
        style={{
          width: "100%",
          background: "none",
          border: "none",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "12px 14px",
          color: "var(--text)",
        }}
      >
        <span className="label">Fills ({fills.length})</span>
        {open ? <ChevronUp size={14} color="var(--text-faint)" /> : <ChevronDown size={14} color="var(--text-faint)" />}
      </button>
      {open && (
        <div style={{ maxHeight: 300, overflowY: "auto", borderTop: "1px solid var(--border)" }}>
          <table className="mono" style={{ fontSize: 12.5 }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border)" }}>
                {["Contract", "Side", "Qty", "Price", "Date", ""].map((h) => (
                  <th key={h} style={{ padding: "8px 12px", color: "var(--text-faint)", fontSize: 11, fontWeight: 600, textTransform: "uppercase" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.map((f) => (
                <tr key={f._id} className="row-hover" style={{ borderBottom: "1px solid var(--border-soft)" }}>
                  <td style={{ padding: "7px 12px" }}>{f.contract}</td>
                  <td style={{ padding: "7px 12px", color: f.side === "B" ? "var(--green)" : "var(--red)" }}>
                    {f.side === "B" ? "Buy" : "Sell"}
                  </td>
                  <td style={{ padding: "7px 12px", color: "var(--text-dim)" }}>{f.qty}</td>
                  <td style={{ padding: "7px 12px", color: "var(--text-dim)" }}>{fmtNum(f.price, 3)}</td>
                  <td style={{ padding: "7px 12px", color: "var(--text-faint)", whiteSpace: "nowrap" }}>{f.dateLabel}</td>
                  <td style={{ padding: "7px 12px", textAlign: "right" }}>
                    <button
                      onClick={() => remove(f._id)}
                      disabled={deletingId === f._id}
                      style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-faint)" }}
                      title="Delete fill"
                    >
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
              {sorted.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ padding: "18px 12px", textAlign: "center", color: "var(--text-faint)" }}>
                    No fills yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
