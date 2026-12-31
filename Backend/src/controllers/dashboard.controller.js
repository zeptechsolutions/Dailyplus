import Habit from "../models/habit.model.js";
import Log from "../models/habitLog.model.js";
import Water from "../models/hydration.model.js";
import Study from "../models/studySession.model.js";
import Reminder from "../models/reminder.model.js";
import { day, shift, scheduled } from "../utils/dates.js";
import { fail } from "../utils/errors.js";
async function report(req, start, end) {
  const user = req.user.id,
    filter = { user, date: { $gte: start, $lte: end } };
  const [habits, logs, water, study, reminders] = await Promise.all([
    Habit.find({ user }),
    Log.find(filter),
    Water.find(filter),
    Study.find(filter),
    Reminder.find({ user, active: true }),
  ]);
  const result = [];
  for (let d = start; d <= end; d = shift(d, 1)) {
    const tasks = habits
      .filter((h) => scheduled(h, d))
      .map((h) => ({
        id: h.id,
        name: h.name,
        time: h.time,
        completed: logs.some(
          (l) => l.date === d && String(l.habit) === h.id && l.completed,
        ),
      }));
    const amount = water
        .filter((x) => x.date === d)
        .reduce((a, x) => a + x.amount, 0),
      minutes = study
        .filter((x) => x.date === d)
        .reduce((a, x) => a + x.minutes, 0);
    const completed =
      tasks.filter((t) => t.completed).length +
      Number(amount >= req.user.settings.waterGoal) +
      Number(minutes >= req.user.settings.studyGoal);
    result.push({
      date: d,
      tasks,
      water: amount,
      study: minutes,
      waterGoal: req.user.settings.waterGoal,
      studyGoal: req.user.settings.studyGoal,
      percent: Math.round((completed / (tasks.length + 2)) * 100),
      reminders: reminders.filter((r) =>
        r.days.includes(new Date(d + "T00:00:00Z").getUTCDay()),
      ),
    });
  }
  return result;
}
export async function dashboard(req, res) {
  const d = day(req, req.query.date);
  res.json((await report(req, d, d))[0]);
}
export async function calendar(req, res) {
  const end = day(req, req.query.end),
    start = day(req, req.query.start ?? shift(end, -6));
  if (start > end || shift(start, 92) < end)
    fail(400, "Rango máximo de 93 días");
  res.json(await report(req, start, end));
}
export async function stats(req, res) {
  const end = day(req, req.query.end),
    start = day(req, req.query.start ?? shift(end, -6));
  if (start > end || shift(start, 92) < end || end > day(req))
    fail(400, "Rango inválido");
  const days = await report(req, start, end);
  res.json({
    days,
    totalWater: days.reduce((a, x) => a + x.water, 0),
    totalStudy: days.reduce((a, x) => a + x.study, 0),
    average: Math.round(days.reduce((a, x) => a + x.percent, 0) / days.length),
  });
}
export async function streaks(req, res) {
  const user = req.user.id;
  const [habits, logs] = await Promise.all([
    Habit.find({ user, active: true }),
    Log.find({ user, completed: true }),
  ]);
  const now = day(req);
  res.json(
    habits.map((h) => {
      const dates = new Set(
        logs.filter((l) => String(l.habit) === h.id).map((l) => l.date),
      );
      let current = 0,
        best = 0,
        run = 0;
      for (let d = h.createdDay; d <= now; d = shift(d, 1)) {
        if (!scheduled(h, d)) continue;
        if (dates.has(d)) {
          run++;
          best = Math.max(best, run);
        } else if (d !== now) run = 0;
      }
      current = run;
      return { habit: h.id, name: h.name, current, best };
    }),
  );
}
