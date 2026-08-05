import React from "react";

export default function MetricTile({ label, value, sub, tone }) {
  const color = tone === "pos" ? "var(--green)" : tone === "neg" ? "var(--red)" : "var(--text)";
  return (
    <div className="panel" style={{ padding: "14px 16px", minWidth: 0 }}>
      <div className="label" style={{ marginBottom: 8 }}>{label}</div>
      <div
        className="mono"
        style={{
          fontSize: 22,
          fontWeight: 600,
          color,
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {value}
      </div>
      {sub && (
        <div className="mono" style={{ fontSize: 11, color: "var(--text-dim)", marginTop: 4 }}>
          {sub}
        </div>
      )}
    </div>
  );
}
