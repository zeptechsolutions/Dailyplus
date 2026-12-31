import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: { type: String, required: true, maxlength: 100 },
    metric: {
      type: String,
      enum: ["water", "study", "habits", "manual"],
      required: true,
    },
    target: { type: Number, required: true, min: 1 },
    progress: { type: Number, default: 0, min: 0 },
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
  },
  { timestamps: true, versionKey: false },
);

export default mongoose.model("Goal", schema);
