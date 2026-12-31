import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    password: { type: String, required: true, select: false },
    settings: {
      waterGoal: { type: Number, default: 2000, min: 1 },
      studyGoal: { type: Number, default: 60, min: 1 },
      timezone: {
        type: String,
        default: "America/El_Salvador",
        validate: (v) => {
          try {
            new Intl.DateTimeFormat("en", { timeZone: v });
            return true;
          } catch {
            return false;
          }
        },
      },
      theme: { type: String, enum: ["dark", "light"], default: "dark" },
    },
  },
  { timestamps: true, versionKey: false },
);

export default mongoose.model("User", schema);
