/**
 * Match buy fills against sell fills per contract, FIFO, to produce
 * closed round-trip trades with realized P&L — and return whatever
 * lots are left unmatched per contract as open positions (for
 * mark-to-market / unrealized P&L against live prices).
 *
 * @param {Array} fills - normalized fills, each { contract, prefix, side, qty, price, date, dateLabel }
 *                         MUST already be sorted chronologically.
 * @param {Object} pointValues - { [prefix]: dollarsPerPointOfPriceMovement }
 * @returns {{ trades: Array, openPositions: Array }}
 */
export function matchTrades(fills, pointValues = {}) {
  const byContract = {};
  for (const f of fills) {
    (byContract[f.contract] = byContract[f.contract] || []).push(f);
  }

  const trades = [];
  const openPositions = [];

  for (const contract of Object.keys(byContract)) {
    const list = byContract[contract];
    const prefix = list[0].prefix;
    const pointValue = Number(pointValues[prefix]) || 0;
    const queue = []; // open lots: { side, price, qty, date, dateLabel }

    for (const fill of list) {
      let remaining = fill.qty;
      while (remaining > 0) {
        const front = queue[0];
        if (!front || front.side === fill.side) {
          queue.push({
            side: fill.side,
            price: fill.price,
            qty: remaining,
            date: fill.date,
            dateLabel: fill.dateLabel,
          });
          remaining = 0;
        } else {
          const matchQty = Math.min(front.qty, remaining);
          const direction = front.side === "B" ? 1 : -1;
          const pnl = (fill.price - front.price) * direction * matchQty * pointValue;

          trades.push({
            contract,
            prefix,
            side: front.side === "B" ? "Long" : "Short",
            qty: matchQty,
            entryDate: front.date,
            entryDateLabel: front.dateLabel,
            entryPrice: front.price,
            exitDate: fill.date,
            exitDateLabel: fill.dateLabel,
            exitPrice: fill.price,
            pnl,
            pointValue,
          });

          front.qty -= matchQty;
          remaining -= matchQty;
          if (front.qty <= 0) queue.shift();
        }
      }
    }

    // Whatever's left in the queue is the open position for this contract.
    // Lots can only be on one side at this point (FIFO always closes
    // opposite-side lots first), so collapse them into one weighted-average entry.
    if (queue.length) {
      const side = queue[0].side;
      const qty = queue.reduce((s, l) => s + l.qty, 0);
      const avgPrice = queue.reduce((s, l) => s + l.qty * l.price, 0) / qty;
      const earliestLot = queue.reduce((earliest, l) => {
        if (!l.date) return earliest;
        return !earliest || l.date < earliest.date ? l : earliest;
      }, null);

      openPositions.push({
        contract,
        prefix,
        side: side === "B" ? "Long" : "Short",
        qty,
        avgEntryPrice: avgPrice,
        openSince: earliestLot?.date || null,
        openSinceLabel: earliestLot?.dateLabel || null,
        pointValue,
      });
    }
  }

  trades.sort((a, b) => {
    const at = a.exitDate ? new Date(a.exitDate).getTime() : 0;
    const bt = b.exitDate ? new Date(b.exitDate).getTime() : 0;
    return at - bt;
  });

  return { trades, openPositions };
}
