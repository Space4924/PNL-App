import React from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";
import { fmtMoney } from "../utils/format.js";

function EquityTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div className="mono panel" style={{ padding: "8px 10px", fontSize: 12, border: "1px solid var(--border)" }}>
      {p.label && <div style={{ color: "var(--text-faint)", marginBottom: 3 }}>{p.label}</div>}
      <div style={{ color: p.equity >= 0 ? "var(--green)" : "var(--red)", fontWeight: 600 }}>
        {fmtMoney(p.equity)}
      </div>
    </div>
  );
}

export default function EquityChart({ data }) {
  return (
    <div className="panel" style={{ padding: "16px 16px 6px" }}>
      <div className="label" style={{ marginBottom: 10 }}>Equity Curve</div>
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="eqFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--amber)" stopOpacity={0.35} />
              <stop offset="100%" stopColor="var(--amber)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--border-soft)" vertical={false} />
          <XAxis dataKey="i" tick={false} axisLine={{ stroke: "var(--border)" }} />
          <YAxis
            tick={{ fill: "var(--text-faint)", fontSize: 10, fontFamily: "JetBrains Mono" }}
            axisLine={{ stroke: "var(--border)" }}
            tickLine={false}
            width={64}
            tickFormatter={(v) => `$${(v / 1000).toFixed(1)}k`}
          />
          <Tooltip content={<EquityTooltip />} />
          <ReferenceLine y={0} stroke="var(--text-faint)" strokeDasharray="3 3" />
          <Area type="monotone" dataKey="equity" stroke="var(--amber)" strokeWidth={2} fill="url(#eqFill)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
