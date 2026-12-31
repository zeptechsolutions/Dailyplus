import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    days: {
      type: [Number],
      default: [0, 1, 2, 3, 4, 5, 6],
      validate: (v) =>
        v.length > 0 && v.every((x) => Number.isInteger(x) && x >= 0 && x <= 6),
    },
    time: { type: String, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    active: { type: Boolean, default: true },
    createdDay: { type: String, required: true },
  },
  { timestamps: true, versionKey: false },
);

export default mongoose.model("Habit", schema);
