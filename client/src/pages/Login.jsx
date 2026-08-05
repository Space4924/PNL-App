import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.error?.message || "Couldn't log in.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Log in" footer={<>New here? <Link to="/register" style={{ color: "var(--amber)" }}>Create an account</Link></>}>
      <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div>
          <div className="label" style={{ marginBottom: 6 }}>Email</div>
          <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <div className="label" style={{ marginBottom: 6 }}>Password</div>
          <input className="input" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {error && <div style={{ color: "var(--red)", fontSize: 12.5 }}>{error}</div>}
        <button className="btn btn-primary" type="submit" disabled={busy} style={{ justifyContent: "center", marginTop: 6 }}>
          {busy ? "Logging in…" : "Log in"}
        </button>
      </form>
    </AuthShell>
  );
}

export function AuthShell({ title, children, footer }) {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--bg)",
      }}
    >
      <div className="panel fade-in" style={{ width: 360, maxWidth: "90vw", padding: 28 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 22 }}>
          <span style={{ fontFamily: "JetBrains Mono, monospace", fontWeight: 700, fontSize: 18, color: "var(--amber)" }}>
            BASIS
          </span>
          <span style={{ color: "var(--text-faint)", fontSize: 13 }}>{title}</span>
        </div>
        {children}
        {footer && <div style={{ marginTop: 18, fontSize: 12.5, color: "var(--text-dim)", textAlign: "center" }}>{footer}</div>}
      </div>
    </div>
  );
}
