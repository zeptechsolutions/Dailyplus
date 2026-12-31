import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    habit: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Habit",
      required: true,
    },
    date: { type: String, required: true },
    completed: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false },
);
schema.index({ user: 1, habit: 1, date: 1 }, { unique: true });
export default mongoose.model("HabitLog", schema);
