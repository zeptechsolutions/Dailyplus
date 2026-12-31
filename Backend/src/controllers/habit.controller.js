import Habit from "../models/habit.model.js";
import Log from "../models/habitLog.model.js";
import { crud } from "../utils/crud.js";
import { day, scheduled } from "../utils/dates.js";
import { fail } from "../utils/errors.js";
export const habits = crud(
  Habit,
  ["name", "days", "time", "active"],
  async (req, data, item) => {
    if (!item) data.createdDay = day(req);
  },
);
export async function complete(req, res) {
  const habit = await Habit.findOne({ _id: req.params.id, user: req.user.id });
  if (!habit) fail(404, "Hábito no encontrado");
  const date = day(req, req.body.date);
  if (!scheduled(habit, date) || date > day(req))
    fail(400, "Actividad no programada o fecha futura");
  if (typeof req.body.completed !== "boolean")
    fail(400, "completed debe ser booleano");
  res.json(
    await Log.findOneAndUpdate(
      { user: req.user.id, habit: habit.id, date },
      { $set: { completed: req.body.completed } },
      { upsert: true, new: true, runValidators: true },
    ),
  );
}
export async function logs(req, res) {
  res.json(
    await Log.find({ user: req.user.id }).sort({ date: -1 }).limit(1000),
  );
}
export async function archive(req, res) {
  const item = await Habit.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    { active: false },
    { new: true },
  );
  if (!item) fail(404, "Hábito no encontrado");
  res.json(item);
}
