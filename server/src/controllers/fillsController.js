import crypto from "crypto";
import Fill from "../models/Fill.js";
import Settings from "../models/Settings.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { normalizeRawRows, parseFileBuffer, parseCsvText } from "../services/parseUpload.js";
import { contractPrefix, normalizeSide } from "../utils/contractPrefix.js";
import { tryParseDate } from "../utils/dateParse.js";

async function ensurePointValuePlaceholder(userId, prefix) {
  const settings = await Settings.findOne({ user: userId });
  if (!settings) return;
  const pv = settings.pointValues || new Map();
  if (!pv.has(prefix)) {
    pv.set(prefix, 0);
    settings.pointValues = pv;
    await settings.save();
  }
}

async function replaceFillsForUser(userId, fills) {
  const batch = crypto.randomUUID();
  const docs = fills.map((f) => ({ ...f, user: userId, batch }));

  // Replace-on-upload keeps the model simple for a personal journal.
  // (Swap this for an insert-only + de-dupe-by-orderId strategy if you
  // want incremental imports instead of a full replace each time.)
  await Fill.deleteMany({ user: userId });
  if (docs.length) await Fill.insertMany(docs, { ordered: false });
  return { batch, count: docs.length };
}

export const uploadFills = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, "No file uploaded — field name must be 'file'.");

  const settings = await Settings.findOne({ user: req.userId });
  const dataOrder = settings?.dataOrder || "newest";

  const rawRows = parseFileBuffer(req.file.buffer, req.file.originalname);
  const { fills, warning } = normalizeRawRows(rawRows, dataOrder);
  if (warning) throw new ApiError(422, warning);

  const { count } = await replaceFillsForUser(req.userId, fills);

  const prefixes = [...new Set(fills.map((f) => f.prefix))];
  if (settings) {
    const pv = settings.pointValues || new Map();
    let changed = false;
    for (const p of prefixes) {
      if (!pv.has(p)) {
        pv.set(p, 0);
        changed = true;
      }
    }
    if (changed) {
      settings.pointValues = pv;
      await settings.save();
    }
  }

  res.status(201).json({ fileName: req.file.originalname, fillsImported: count, prefixes });
});

export const syncFromSheet = asyncHandler(async (req, res) => {
  const { url } = req.body;
  if (!url) throw new ApiError(400, "A published CSV URL is required.");

  let text;
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`upstream returned ${response.status}`);
    text = await response.text();
  } catch (err) {
    throw new ApiError(
      422,
      "Couldn't fetch that sheet. In Google Sheets: File > Share > Publish to web > CSV, then use that link."
    );
  }

  const settings = await Settings.findOne({ user: req.userId });
  const dataOrder = settings?.dataOrder || "newest";

  const rawRows = parseCsvText(text);
  const { fills, warning } = normalizeRawRows(rawRows, dataOrder);
  if (warning) throw new ApiError(422, warning);

  const { count } = await replaceFillsForUser(req.userId, fills);

  if (settings) {
    settings.sheetUrl = url;
    await settings.save();
  }

  res.json({ fillsImported: count, syncedAt: new Date().toISOString() });
});

export const listFills = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(500, Number(req.query.limit) || 100);

  const [items, totalCount] = await Promise.all([
    Fill.find({ user: req.userId })
      .sort({ date: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Fill.countDocuments({ user: req.userId }),
  ]);

  res.json({ items, page, limit, totalCount, totalPages: Math.ceil(totalCount / limit) });
});

export const clearFills = asyncHandler(async (req, res) => {
  const result = await Fill.deleteMany({ user: req.userId });
  res.json({ deleted: result.deletedCount });
});

function buildFillDoc(body) {
  const { contract, side, qty, price, date, time } = body;
  if (!contract || !side || !qty || price === undefined || price === null) {
    throw new ApiError(400, "contract, side, qty and price are all required.");
  }
  const normSide = normalizeSide(side);
  if (!normSide) throw new ApiError(400, "side must be Buy or Sell.");
  const numQty = Math.abs(Number(qty));
  const numPrice = Number(price);
  if (!numQty || !isFinite(numPrice)) throw new ApiError(400, "qty and price must be numbers.");

  let dt = date ? tryParseDate(date) : new Date();
  if (dt && time) {
    const m = String(time).match(/(\d{1,2}):(\d{2})(?::(\d{2}))?/);
    if (m) dt = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate(), Number(m[1]), Number(m[2]), Number(m[3] || 0));
  }
  if (!dt) dt = new Date();

  return {
    contract: String(contract).trim(),
    prefix: contractPrefix(contract),
    side: normSide,
    qty: numQty,
    price: numPrice,
    date: dt,
    dateLabel: dt.toLocaleString("en-AU", {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }),
    batch: "manual",
  };
}

export const createFill = asyncHandler(async (req, res) => {
  const doc = buildFillDoc(req.body);
  const fill = await Fill.create({ ...doc, user: req.userId });
  await ensurePointValuePlaceholder(req.userId, doc.prefix);
  res.status(201).json({ fill });
});

export const updateFill = asyncHandler(async (req, res) => {
  const doc = buildFillDoc(req.body);
  const fill = await Fill.findOneAndUpdate(
    { _id: req.params.id, user: req.userId },
    { $set: doc },
    { new: true }
  );
  if (!fill) throw new ApiError(404, "Fill not found.");
  await ensurePointValuePlaceholder(req.userId, doc.prefix);
  res.json({ fill });
});

export const deleteFill = asyncHandler(async (req, res) => {
  const result = await Fill.deleteOne({ _id: req.params.id, user: req.userId });
  if (!result.deletedCount) throw new ApiError(404, "Fill not found.");
  res.json({ deleted: true });
});
