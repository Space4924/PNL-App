export function computeSummary(trades) {
  const total = trades.length;
  const totalPnl = trades.reduce((s, t) => s + t.pnl, 0);
  const wins = trades.filter((t) => t.pnl > 0);
  const losses = trades.filter((t) => t.pnl < 0);
  const winRate = total ? (wins.length / total) * 100 : 0;
  const avgWin = wins.length ? wins.reduce((s, t) => s + t.pnl, 0) / wins.length : 0;
  const avgLoss = losses.length ? losses.reduce((s, t) => s + t.pnl, 0) / losses.length : 0;
  const grossWin = wins.reduce((s, t) => s + t.pnl, 0);
  const grossLoss = Math.abs(losses.reduce((s, t) => s + t.pnl, 0));
  const profitFactor = grossLoss > 0 ? grossWin / grossLoss : grossWin > 0 ? Infinity : 0;
  const best = trades.reduce((m, t) => (t.pnl > m ? t.pnl : m), 0);
  const worst = trades.reduce((m, t) => (t.pnl < m ? t.pnl : m), 0);

  let equity = 0;
  const curve = trades.map((t, i) => {
    equity += t.pnl;
    return { i, equity, label: t.exitDateLabel };
  });

  const byContract = {};
  for (const t of trades) {
    byContract[t.prefix] = (byContract[t.prefix] || 0) + t.pnl;
  }
  const contractBars = Object.keys(byContract)
    .map((k) => ({ name: k, pnl: byContract[k] }))
    .sort((a, b) => b.pnl - a.pnl);

  return {
    total,
    totalPnl,
    winRate,
    avgWin,
    avgLoss,
    profitFactor: profitFactor === Infinity ? null : profitFactor,
    best,
    worst,
    winCount: wins.length,
    lossCount: losses.length,
    curve,
    contractBars,
  };
}
