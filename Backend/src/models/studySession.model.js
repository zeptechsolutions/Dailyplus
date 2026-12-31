import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      required: true,
    },
    date: { type: String, required: true },
    minutes: { type: Number, required: true, min: 1, max: 1440 },
    notes: { type: String, maxlength: 1000 },
  },
  { timestamps: true, versionKey: false },
);

export default mongoose.model("StudySession", schema);
