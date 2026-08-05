import mongoose from "mongoose";

// One document per executed fill (a single row from the broker export).
// Trades (matched round-trips) are derived from these at read time by
// the FIFO matcher service — we never store computed P&L here, so
// editing a point value in Settings retroactively recalculates
// everything without a migration.
const fillSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    contract: { type: String, required: true, trim: true },
    prefix: { type: String, required: true, trim: true, uppercase: true, index: true },
    side: { type: String, enum: ["B", "S"], required: true },
    qty: { type: Number, required: true, min: 0 },
    price: { type: Number, required: true },
    date: { type: Date, default: null },
    dateLabel: { type: String, default: "" },
    sourceRowIndex: { type: Number, default: 0 },
    batch: { type: String, default: "" }, // groups fills from one upload, for undo/clear-by-batch
  },
  { timestamps: true }
);

// Every read for this app is "give me this user's fills, in order" —
// this compound index covers that access pattern directly.
fillSchema.index({ user: 1, date: 1 });
fillSchema.index({ user: 1, contract: 1, date: 1 });

export default mongoose.model("Fill", fillSchema);
