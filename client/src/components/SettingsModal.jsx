import React, { useState, useEffect } from "react";
import { X, Info, Trash2 } from "lucide-react";

export default function SettingsModal({
  open,
  onClose,
  prefixes,
  settings,
  onSave,
  onClear,
}) {
  const [pointValues, setPointValues] = useState({});
  const [dataOrder, setDataOrder] = useState("newest");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings) {
      setPointValues(settings.pointValues || {});
      setDataOrder(settings.dataOrder || "newest");
    }
  }, [settings, open]);

  if (!open) return null;

  const save = async () => {
    setSaving(true);
    try {
      await onSave({ pointValues, dataOrder });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.55)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 50,
      }}
      onClick={onClose}
    >
      <div
        className="panel fade-in"
        onClick={(e) => e.stopPropagation()}
        style={{ width: 480, maxWidth: "92vw", maxHeight: "85vh", overflowY: "auto", padding: 22 }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontWeight: 700, fontSize: 16 }}>Settings</div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer" }}>
            <X size={18} color="var(--text-dim)" />
          </button>
        </div>

        <div
          style={{
            marginTop: 14,
            padding: "10px 12px",
            background: "rgba(232,163,61,0.06)",
            border: "1px solid var(--amber-dim)",
            borderRadius: 6,
            display: "flex",
            gap: 8,
            fontSize: 12,
            color: "var(--text-dim)",
            lineHeight: 1.5,
          }}
        >
          <Info size={26} color="var(--amber)" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            IR / YT / XT / IB futures have <b style={{ color: "var(--text)" }}>variable tick values</b> that move
            with the yield level. Set the $ P&L per 1.00 of price movement per contract below (back it out from a
            known trade on your statement), and every trade recalculates.
          </div>
        </div>

        <div className="label" style={{ marginTop: 18, marginBottom: 8 }}>Value per point, by contract</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {prefixes.length === 0 && (
            <div className="mono" style={{ color: "var(--text-faint)", fontSize: 13 }}>
              Upload a file to see contracts here.
            </div>
          )}
          {prefixes.map((p) => (
            <div key={p} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
              <div className="mono" style={{ fontSize: 13, fontWeight: 600 }}>{p}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ color: "var(--text-faint)", fontSize: 13 }}>$</span>
                <input
                  type="number"
                  className="input mono"
                  style={{ width: 100, padding: "6px 8px" }}
                  value={pointValues[p] ?? ""}
                  onChange={(e) => setPointValues((prev) => ({ ...prev, [p]: e.target.value }))}
                  placeholder="0.00"
                />
              </div>
            </div>
          ))}
        </div>

        <div className="label" style={{ marginTop: 22, marginBottom: 8 }}>File row order</div>
        <div style={{ display: "flex", gap: 8 }}>
          {["newest", "oldest"].map((o) => (
            <button
              key={o}
              onClick={() => setDataOrder(o)}
              className="btn"
              style={{
                flex: 1,
                justifyContent: "center",
                textTransform: "capitalize",
                borderColor: dataOrder === o ? "var(--amber)" : "var(--border)",
                background: dataOrder === o ? "rgba(232,163,61,0.1)" : "transparent",
                color: dataOrder === o ? "var(--amber)" : "var(--text-dim)",
              }}
            >
              {o} first
            </button>
          ))}
        </div>
        <div style={{ fontSize: 11, color: "var(--text-faint)", marginTop: 6 }}>
          Only used as a fallback when rows have no readable date/time.
        </div>

        <button className="btn btn-primary" onClick={save} disabled={saving} style={{ width: "100%", justifyContent: "center", marginTop: 20 }}>
          {saving ? "Saving…" : "Save settings"}
        </button>

        <button
          onClick={onClear}
          className="btn btn-danger"
          style={{ width: "100%", justifyContent: "center", marginTop: 10 }}
        >
          <Trash2 size={13} /> Clear all data
        </button>
      </div>
    </div>
  );
}
