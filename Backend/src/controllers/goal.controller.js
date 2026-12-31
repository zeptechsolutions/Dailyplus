import Goal from "../models/goal.model.js";
import Water from "../models/hydration.model.js";
import Study from "../models/studySession.model.js";
import Log from "../models/habitLog.model.js";
import { crud } from "../utils/crud.js";
import { dateKey } from "../utils/dates.js";
import { fail } from "../utils/errors.js";
export const goals = crud(
  Goal,
  ["name", "metric", "target", "progress", "startDate", "endDate"],
  async (req, data, item) => {
    const start = dateKey(data.startDate ?? item?.startDate),
      end = dateKey(data.endDate ?? item?.endDate);
    if (start > end) fail(400, "Rango inválido");
  },
);
export async function listGoals(req, res) {
  const items = await Goal.find({ user: req.user.id });
  res.json(
    await Promise.all(
      items.map(async (g) => {
        let progress = g.progress;
        const filter = {
          user: req.user.id,
          date: { $gte: g.startDate, $lte: g.endDate },
        };
        if (g.metric === "habits")
          progress = await Log.countDocuments({ ...filter, completed: true });
        if (["water", "study"].includes(g.metric)) {
          const rows = await (g.metric === "water" ? Water : Study).find(
            filter,
          );
          progress = rows.reduce(
            (a, x) => a + (g.metric === "water" ? x.amount : x.minutes),
            0,
          );
        }
        return {
          ...g.toObject(),
          progress,
          percent: Math.min(100, Math.round((progress / g.target) * 100)),
        };
      }),
    ),
  );
}
