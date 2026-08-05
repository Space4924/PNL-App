import mongoose from "mongoose";

const settingsSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    // $ P&L per 1.00 of price movement, keyed by contract prefix (IR, YT, XT, IB, ...).
    // Left for the user to set — ASX interest-rate futures have variable tick values
    // that move with the yield level, so there's no safe universal default.
    pointValues: { type: Map, of: Number, default: {} },
    dataOrder: { type: String, enum: ["newest", "oldest"], default: "newest" },
    sheetUrl: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("Settings", settingsSchema);
