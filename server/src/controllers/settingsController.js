import Settings from "../models/Settings.js";
import { asyncHandler } from "../utils/asyncHandler.js";

function serialize(settings) {
  return {
    pointValues: Object.fromEntries(settings.pointValues || new Map()),
    dataOrder: settings.dataOrder,
    sheetUrl: settings.sheetUrl,
  };
}

export const getSettings = asyncHandler(async (req, res) => {
  let settings = await Settings.findOne({ user: req.userId });
  if (!settings) settings = await Settings.create({ user: req.userId });
  res.json(serialize(settings));
});

export const updateSettings = asyncHandler(async (req, res) => {
  const { pointValues, dataOrder, sheetUrl } = req.body;

  let settings = await Settings.findOne({ user: req.userId });
  if (!settings) settings = new Settings({ user: req.userId });

  if (pointValues && typeof pointValues === "object") {
    settings.pointValues = new Map(
      Object.entries(pointValues).map(([k, v]) => [k, Number(v) || 0])
    );
  }
  if (dataOrder === "newest" || dataOrder === "oldest") settings.dataOrder = dataOrder;
  if (typeof sheetUrl === "string") settings.sheetUrl = sheetUrl;

  await settings.save();
  res.json(serialize(settings));
});
