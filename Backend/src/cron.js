import mongoose from "mongoose";
import { connectDB } from "./database.js";
import { tick } from "./utils/push.js";
try {
  await connectDB();
  await tick();
} finally {
  await mongoose.disconnect();
}
