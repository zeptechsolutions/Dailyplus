import pushRoutes from "./routes/push.routes.js";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { FRONTEND_URL } from "./config.js";
import { errorHandler } from "./utils/errors.js";
import auth from "./routes/auth.routes.js";
import habit from "./routes/habit.routes.js";
import hydration from "./routes/hydration.routes.js";
import study from "./routes/study.routes.js";
import goal from "./routes/goal.routes.js";
import reminder from "./routes/reminder.routes.js";
import dashboard from "./routes/dashboard.routes.js";
const app = express();
app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: FRONTEND_URL, credentials: true }));
app.use(express.json({ limit: "32kb" }));
app.use(cookieParser());
app.use((req, res, next) => {
  if (
    !["GET", "HEAD", "OPTIONS"].includes(req.method) &&
    req.get("origin") !== FRONTEND_URL
  )
    return res.status(403).json({ message: "Origen no permitido" });
  next();
});
app.get("/api/health", (req, res) => res.json({ app: "Dayli+", status: "ok" }));
app.use("/api/push", pushRoutes);
app.use("/api/auth", auth);
app.use("/api/habits", habit);
app.use("/api/hydration", hydration);
app.use("/api/study", study);
app.use("/api/goals", goal);
app.use("/api/reminders", reminder);
app.use("/api/dashboard", dashboard);
app.use((req, res) => res.status(404).json({ message: "Ruta no encontrada" }));
app.use(errorHandler);
export default app;
