/**
 * Attach mark-to-market unrealized P&L to each open position, using
 * whatever live price is on file for its contract prefix.
 *
 * @param {Array} openPositions - from fifoMatcher: { contract, prefix, side, qty, avgEntryPrice, pointValue }
 * @param {Object} livePrices - { [prefix]: price }
 */
export function computeUnrealized(openPositions, livePrices = {}) {
  const positions = openPositions.map((pos) => {
    const livePrice = livePrices[pos.prefix];
    if (livePrice === undefined || livePrice === null) {
      return { ...pos, livePrice: null, unrealizedPnl: null };
    }
    const direction = pos.side === "Long" ? 1 : -1;
    const unrealizedPnl = (livePrice - pos.avgEntryPrice) * direction * pos.qty * pos.pointValue;
    return { ...pos, livePrice, unrealizedPnl };
  });

  const totalUnrealized = positions.reduce(
    (sum, p) => (p.unrealizedPnl === null ? sum : sum + p.unrealizedPnl),
    0
  );
  const missingPrices = [...new Set(positions.filter((p) => p.livePrice === null).map((p) => p.prefix))];

  return { positions, totalUnrealized, missingPrices };
}
