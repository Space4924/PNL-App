import React, { useRef, useState } from "react";
import { Upload } from "lucide-react";

export default function UploadPanel({ onFile, error }) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        if (e.dataTransfer.files?.[0]) onFile(e.dataTransfer.files[0]);
      }}
      className="panel"
      style={{
        borderStyle: "dashed",
        borderColor: dragOver ? "var(--amber)" : "var(--border)",
        background: dragOver ? "rgba(232,163,61,0.04)" : "var(--panel)",
        padding: "72px 24px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 14,
      }}
    >
      <div
        style={{
          width: 46,
          height: 46,
          borderRadius: "50%",
          border: "1px solid var(--amber-dim)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Upload size={20} color="var(--amber)" />
      </div>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontWeight: 600, fontSize: 15 }}>Drop your fills file here</div>
        <div style={{ fontSize: 13, color: "var(--text-dim)", marginTop: 4 }}>
          CSV or Excel — Date, Contract, B/S, Fill Qty, Price
        </div>
      </div>
      <button className="btn btn-primary" onClick={() => inputRef.current?.click()}>
        Choose file
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".csv,.xlsx,.xls"
        style={{ display: "none" }}
        onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
      />
      {error && (
        <div className="mono" style={{ color: "var(--red)", fontSize: 12, marginTop: 8, maxWidth: 440, textAlign: "center" }}>
          {error}
        </div>
      )}
    </div>
  );
}
