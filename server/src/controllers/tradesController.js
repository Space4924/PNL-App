import Fill from "../models/Fill.js";
import Settings from "../models/Settings.js";
import LivePrice from "../models/LivePrice.js";
import { matchTrades } from "../services/fifoMatcher.js";
import { computeSummary } from "../services/summaryService.js";
import { computeUnrealized } from "../services/positionsService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// For a personal trading journal, a user's full fill history comfortably
// fits in memory (even a few thousand fills is a small payload), so we
// FIFO-match on demand rather than persisting trades. If this ever needs
// to scale to millions of fills per user, the natural next step is an
// incremental matcher that only reprocesses fills since the last close.
export const getTrades = asyncHandler(async (req, res) => {
  const [fills, settings, priceRows] = await Promise.all([
    Fill.find({ user: req.userId }).sort({ date: 1 }).lean(),
    Settings.findOne({ user: req.userId }).lean(),
    LivePrice.find({ user: req.userId }).lean(),
  ]);

  const pointValues = settings?.pointValues ? Object.fromEntries(settings.pointValues) : {};
  const livePrices = Object.fromEntries(priceRows.map((p) => [p.prefix, p.price]));

  const { trades, openPositions } = matchTrades(fills, pointValues);
  const summary = computeSummary(trades);
  const { positions, totalUnrealized, missingPrices } = computeUnrealized(openPositions, livePrices);

  const prefixes = [...new Set(fills.map((f) => f.prefix))].sort();
  const missingPointValues = prefixes.filter((p) => !Number(pointValues[p]));

  res.json({
    trades,
    summary,
    prefixes,
    missingPointValues,
    openPositions: positions,
    totalUnrealized,
    missingPrices,
  });
});
