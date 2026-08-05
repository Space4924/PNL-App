import mongoose from "mongoose";

// One row per (user, prefix) — "the last known price for IR". Filled in
// manually for now; once a market-data API is wired up, the same sync
// job just upserts these instead of a human typing them in.
const livePriceSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    prefix: { type: String, required: true, uppercase: true, trim: true },
    price: { type: Number, required: true },
    source: { type: String, enum: ["manual", "api"], default: "manual" },
  },
  { timestamps: true }
);

livePriceSchema.index({ user: 1, prefix: 1 }, { unique: true });

export default mongoose.model("LivePrice", livePriceSchema);
