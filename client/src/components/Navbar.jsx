import React from "react";
import { Upload, Settings as SettingsIcon, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar({ fileName, onOpenSettings, onToggleImport }) {
  const { user, logout } = useAuth();

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 22, flexWrap: "wrap", gap: 12 }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
        <span style={{ fontFamily: "JetBrains Mono, monospace", fontWeight: 700, fontSize: 20, color: "var(--amber)" }}>
          BASIS
        </span>
        {fileName && (
          <span className="mono" style={{ fontSize: 12, color: "var(--text-faint)" }}>
            {fileName}
          </span>
        )}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <button className="btn" onClick={onToggleImport}>
          <Upload size={13} /> Import file
        </button>
        <button className="btn" onClick={onOpenSettings}>
          <SettingsIcon size={13} /> Settings
        </button>
        <span style={{ fontSize: 12, color: "var(--text-faint)", marginLeft: 4 }}>{user?.name}</span>
        <button className="btn" onClick={logout} title="Log out">
          <LogOut size={13} />
        </button>
      </div>
    </div>
  );
}
