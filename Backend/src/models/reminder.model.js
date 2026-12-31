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
    time: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    days: {
      type: [Number],
      default: [0, 1, 2, 3, 4, 5, 6],
      validate: (v) =>
        v.length > 0 && v.every((x) => Number.isInteger(x) && x >= 0 && x <= 6),
    },
    active: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false },
);

export default mongoose.model("Reminder", schema);
