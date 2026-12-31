import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    date: { type: String, required: true },
    amount: { type: Number, required: true, min: 1, max: 10000 },
  },
  { timestamps: true, versionKey: false },
);

export default mongoose.model("Hydration", schema);
