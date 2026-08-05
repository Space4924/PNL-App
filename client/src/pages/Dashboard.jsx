import React, { useState, useEffect, useCallback } from "react";
import { RefreshCw } from "lucide-react";
import api from "../api/client.js";
import Navbar from "../components/Navbar.jsx";
import UploadPanel from "../components/UploadPanel.jsx";
import ManualFillForm from "../components/ManualFillForm.jsx";
import FillsList from "../components/FillsList.jsx";
import OpenPositions from "../components/OpenPositions.jsx";
import MetricTile from "../components/MetricTile.jsx";
import EquityChart from "../components/EquityChart.jsx";
import ContractBarChart from "../components/ContractBarChart.jsx";
import TradeTable from "../components/TradeTable.jsx";
import SettingsModal from "../components/SettingsModal.jsx";
import { fmtMoney, fmtNum } from "../utils/format.js";

export default function Dashboard() {
  const [fileName, setFileName] = useState("");
  const [tradesData, setTradesData] = useState(null);
  const [fills, setFills] = useState([]);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploadError, setUploadError] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [sheetUrl, setSheetUrl] = useState("");
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [tradesRes, settingsRes, fillsRes] = await Promise.all([
        api.get("/trades"),
        api.get("/settings"),
        api.get("/fills", { params: { limit: 500 } }),
      ]);
      setTradesData(tradesRes.data);
      setSettings(settingsRes.data);
      setSheetUrl(settingsRes.data.sheetUrl || "");
      setFills(fillsRes.data.items);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const onFile = useCallback(
    async (file) => {
      setUploadError("");
      const form = new FormData();
      form.append("file", file);
      try {
        const res = await api.post("/fills/upload", form, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setFileName(res.data.fileName);
        setShowImport(false);
        await refresh();
      } catch (err) {
        setUploadError(err.response?.data?.error?.message || "Couldn't parse that file.");
      }
    },
    [refresh]
  );

  const saveSettings = useCallback(
    async (payload) => {
      const res = await api.put("/settings", payload);
      setSettings(res.data);
      await refresh();
    },
    [refresh]
  );

  const clearAll = useCallback(async () => {
    await api.delete("/fills");
    setFileName("");
    setSettingsOpen(false);
    await refresh();
  }, [refresh]);

  const syncFromSheet = useCallback(async () => {
    if (!sheetUrl) return;
    setSyncing(true);
    setSyncMsg("");
    try {
      await api.post("/fills/sync-sheet", { url: sheetUrl });
      setFileName("Live sheet");
      await refresh();
      setSyncMsg("Synced " + new Date().toLocaleTimeString());
    } catch (err) {
      setSyncMsg(err.response?.data?.error?.message || "Couldn't sync that sheet.");
    } finally {
      setSyncing(false);
    }
  }, [sheetUrl, refresh]);

  const hasData = fills.length > 0;
  const summary = tradesData?.summary;
  const prefixes = tradesData?.prefixes || [];
  const missing = tradesData?.missingPointValues || [];
  const openPositions = tradesData?.openPositions || [];
  const totalUnrealized = tradesData?.totalUnrealized || 0;

  return (
    <div style={{ padding: "20px 24px 60px", maxWidth: 1200, margin: "0 auto" }}>
      <Navbar
        fileName={fileName}
        hasData={hasData}
        onFile={onFile}
        onOpenSettings={() => setSettingsOpen(true)}
        onToggleImport={() => setShowImport((s) => !s)}
      />

      {loading && !tradesData && (
        <div className="mono" style={{ color: "var(--text-faint)", padding: 40, textAlign: "center" }}>
          loading…
        </div>
      )}

      {!loading && (
        <>
          <ManualFillForm onAdded={refresh} />

          {showImport && (
            <div style={{ marginBottom: 18 }}>
              <UploadPanel onFile={onFile} error={uploadError} />
            </div>
          )}

          {hasData && <FillsList fills={fills} onChanged={refresh} />}

          {hasData && summary && (
            <>
              {missing.length > 0 && (
                <div
                  style={{
                    marginBottom: 16,
                    padding: "10px 12px",
                    borderRadius: 6,
                    border: "1px solid var(--amber-dim)",
                    background: "rgba(232,163,61,0.06)",
                    color: "var(--amber)",
                    fontSize: 12,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                    flexWrap: "wrap",
                  }}
                >
                  <span>
                    No value-per-point set for: <b>{missing.join(", ")}</b> — P&L for those contracts will show as
                    $0 until you set it.
                  </span>
                  <button className="btn" onClick={() => setSettingsOpen(true)} style={{ borderColor: "var(--amber-dim)", color: "var(--amber)" }}>
                    Set now
                  </button>
                </div>
              )}

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10, marginBottom: 18 }}>
                <MetricTile label="Closed Trades" value={summary.total} />
                <MetricTile label="Realized P&L" value={fmtMoney(summary.totalPnl)} tone={summary.totalPnl > 0 ? "pos" : summary.totalPnl < 0 ? "neg" : undefined} />
                <MetricTile label="Unrealized P&L" value={fmtMoney(totalUnrealized)} tone={totalUnrealized > 0 ? "pos" : totalUnrealized < 0 ? "neg" : undefined} />
                <MetricTile label="Win Rate" value={`${fmtNum(summary.winRate, 1)}%`} sub={`${summary.winCount}W / ${summary.lossCount}L`} />
                <MetricTile label="Profit Factor" value={summary.profitFactor === null ? "∞" : fmtNum(summary.profitFactor, 2)} />
                <MetricTile label="Avg Win" value={fmtMoney(summary.avgWin)} tone="pos" />
                <MetricTile label="Avg Loss" value={fmtMoney(summary.avgLoss)} tone="neg" />
                <MetricTile label="Best Trade" value={fmtMoney(summary.best)} tone="pos" />
              </div>

              <OpenPositions positions={openPositions} totalUnrealized={totalUnrealized} onPriceChanged={refresh} />

              <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 12, marginBottom: 18 }}>
                <EquityChart data={summary.curve} />
                <ContractBarChart data={summary.contractBars} />
              </div>

              <TradeTable trades={tradesData.trades} prefixes={prefixes} />

              <div className="panel" style={{ marginTop: 18, padding: "14px 16px" }}>
                <div className="label" style={{ marginBottom: 10 }}>Live sync from Google Sheet (optional)</div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <input
                    value={sheetUrl}
                    onChange={(e) => setSheetUrl(e.target.value)}
                    placeholder="Published CSV link — File > Share > Publish to web > CSV"
                    className="input mono"
                    style={{ flex: 1, minWidth: 220 }}
                  />
                  <button className="btn btn-primary" onClick={syncFromSheet} disabled={syncing || !sheetUrl}>
                    <RefreshCw size={13} className={syncing ? "spin" : ""} /> {syncing ? "Syncing…" : "Sync now"}
                  </button>
                </div>
                {syncMsg && (
                  <div className="mono" style={{ marginTop: 8, fontSize: 11.5, color: syncMsg.startsWith("Synced") ? "var(--green)" : "var(--red)" }}>
                    {syncMsg}
                  </div>
                )}
              </div>
            </>
          )}

          {!hasData && !showImport && (
            <div className="mono" style={{ color: "var(--text-faint)", padding: "30px 0", textAlign: "center", fontSize: 12.5 }}>
              No fills yet — add one above, or{" "}
              <button onClick={() => setShowImport(true)} style={{ background: "none", border: "none", color: "var(--amber)", cursor: "pointer", fontFamily: "inherit", fontSize: 12.5 }}>
                import a file
              </button>
              .
            </div>
          )}
        </>
      )}

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        prefixes={prefixes}
        settings={settings}
        onSave={saveSettings}
        onClear={clearAll}
      />
    </div>
  );
}
