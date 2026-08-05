import LivePrice from "../models/LivePrice.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { fetchLivePricesFromApi } from "../services/marketDataProvider.js";

export const getPrices = asyncHandler(async (req, res) => {
  const rows = await LivePrice.find({ user: req.userId }).lean();
  const prices = {};
  for (const r of rows) prices[r.prefix] = { price: r.price, source: r.source, updatedAt: r.updatedAt };
  res.json({ prices });
});

export const upsertPrice = asyncHandler(async (req, res) => {
  const { prefix, price } = req.body;
  if (!prefix || price === undefined || price === null || !isFinite(Number(price))) {
    throw new ApiError(400, "prefix and a numeric price are required.");
  }

  const row = await LivePrice.findOneAndUpdate(
    { user: req.userId, prefix: String(prefix).toUpperCase() },
    { price: Number(price), source: "manual" },
    { upsert: true, new: true }
  );

  res.json({ prefix: row.prefix, price: row.price, source: row.source, updatedAt: row.updatedAt });
});

export const deletePrice = asyncHandler(async (req, res) => {
  await LivePrice.deleteOne({ user: req.userId, prefix: req.params.prefix.toUpperCase() });
  res.json({ deleted: true });
});

// Called once you've wired fetchLivePricesFromApi() up to your real API.
export const syncPricesFromApi = asyncHandler(async (req, res) => {
  const prices = await fetchLivePricesFromApi(req.body || {});
  const ops = Object.entries(prices).map(([prefix, price]) => ({
    updateOne: {
      filter: { user: req.userId, prefix: prefix.toUpperCase() },
      update: { $set: { price: Number(price), source: "api" } },
      upsert: true,
    },
  }));
  if (ops.length) await LivePrice.bulkWrite(ops);
  res.json({ updated: ops.length, syncedAt: new Date().toISOString() });
});
