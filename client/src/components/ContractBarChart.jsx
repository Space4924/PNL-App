import React from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell } from "recharts";
import { fmtMoney } from "../utils/format.js";

export default function ContractBarChart({ data }) {
  return (
    <div className="panel" style={{ padding: "16px 16px 6px" }}>
      <div className="label" style={{ marginBottom: 10 }}>P&L by Contract</div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} layout="vertical" margin={{ left: 4 }}>
          <CartesianGrid stroke="var(--border-soft)" horizontal={false} />
          <XAxis type="number" hide />
          <YAxis
            type="category"
            dataKey="name"
            tick={{ fill: "var(--text-dim)", fontSize: 11, fontFamily: "JetBrains Mono" }}
            axisLine={false}
            tickLine={false}
            width={54}
          />
          <Tooltip
            cursor={{ fill: "rgba(255,255,255,0.03)" }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const p = payload[0].payload;
              return (
                <div
                  className="mono panel"
                  style={{ padding: "6px 9px", fontSize: 12, color: p.pnl >= 0 ? "var(--green)" : "var(--red)" }}
                >
                  {p.name}: {fmtMoney(p.pnl)}
                </div>
              );
            }}
          />
          <Bar dataKey="pnl" radius={[0, 3, 3, 0]}>
            {data.map((entry, idx) => (
              <Cell key={idx} fill={entry.pnl >= 0 ? "var(--green)" : "var(--red)"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
