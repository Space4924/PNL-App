import React, { useMemo, useState } from "react";
import { Search, ChevronUp, ChevronDown, TrendingUp, TrendingDown } from "lucide-react";
import { fmtMoney, fmtNum } from "../utils/format.js";

const COLUMNS = [
  ["contract", "Contract"],
  ["side", "Side"],
  ["qty", "Qty"],
  ["entryPrice", "Entry"],
  ["exitPrice", "Exit"],
  ["exitDate", "Closed"],
  ["pnl", "P&L"],
];

export default function TradeTable({ trades, prefixes }) {
  const [search, setSearch] = useState("");
  const [contractFilter, setContractFilter] = useState("ALL");
  const [sortKey, setSortKey] = useState("exitDate");
  const [sortDir, setSortDir] = useState("desc");

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  const filtered = useMemo(() => {
    let t = trades;
    if (contractFilter !== "ALL") t = t.filter((x) => x.prefix === contractFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      t = t.filter((x) => x.contract.toLowerCase().includes(q));
    }
    const dir = sortDir === "asc" ? 1 : -1;
    t = [...t].sort((a, b) => {
      let av = a[sortKey];
      let bv = b[sortKey];
      if (sortKey === "exitDate" || sortKey === "entryDate") {
        av = av ? new Date(av).getTime() : 0;
        bv = bv ? new Date(bv).getTime() : 0;
      }
      if (typeof av === "string") return av.localeCompare(bv) * dir;
      return ((av ?? 0) - (bv ?? 0)) * dir;
    });
    return t;
  }, [trades, contractFilter, search, sortKey, sortDir]);

  return (
    <div className="panel" style={{ overflow: "hidden" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "12px 14px",
          borderBottom: "1px solid var(--border)",
          flexWrap: "wrap",
          gap: 10,
        }}
      >
        <div className="label">Trade Log ({filtered.length})</div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <div style={{ position: "relative" }}>
            <Search size={13} color="var(--text-faint)" style={{ position: "absolute", left: 8, top: 8 }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="search contract"
              className="input mono"
              style={{ padding: "6px 8px 6px 26px", width: 150, fontSize: 12 }}
            />
          </div>
          <select
            value={contractFilter}
            onChange={(e) => setContractFilter(e.target.value)}
            className="input mono"
            style={{ padding: "6px 8px", fontSize: 12, width: "auto" }}
          >
            <option value="ALL">All contracts</option>
            {prefixes.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table className="mono" style={{ fontSize: 12.5 }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border)" }}>
              {COLUMNS.map(([key, label]) => (
                <th
                  key={key}
                  onClick={() => toggleSort(key)}
                  style={{
                    padding: "9px 12px",
                    color: "var(--text-faint)",
                    fontWeight: 600,
                    fontSize: 11,
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    cursor: "pointer",
                    userSelect: "none",
                    whiteSpace: "nowrap",
                  }}
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
                    {label}
                    {sortKey === key && (sortDir === "asc" ? <ChevronUp size={11} /> : <ChevronDown size={11} />)}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((t, i) => (
              <tr key={i} className="row-hover" style={{ borderBottom: "1px solid var(--border-soft)" }}>
                <td style={{ padding: "8px 12px", color: "var(--text)", whiteSpace: "nowrap" }}>{t.contract}</td>
                <td style={{ padding: "8px 12px" }}>
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 3,
                      color: t.side === "Long" ? "var(--green)" : "var(--red)",
                      fontWeight: 600,
                    }}
                  >
                    {t.side === "Long" ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                    {t.side}
                  </span>
                </td>
                <td style={{ padding: "8px 12px", color: "var(--text-dim)" }}>{t.qty}</td>
                <td style={{ padding: "8px 12px", color: "var(--text-dim)" }}>{fmtNum(t.entryPrice, 3)}</td>
                <td style={{ padding: "8px 12px", color: "var(--text-dim)" }}>{fmtNum(t.exitPrice, 3)}</td>
                <td style={{ padding: "8px 12px", color: "var(--text-faint)", whiteSpace: "nowrap" }}>{t.exitDateLabel}</td>
                <td style={{ padding: "8px 12px", fontWeight: 700, color: t.pnl >= 0 ? "var(--green)" : "var(--red)" }}>
                  {fmtMoney(t.pnl)}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} style={{ padding: "24px 12px", textAlign: "center", color: "var(--text-faint)" }}>
                  No trades match.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
