import Reminder from "../models/reminder.model.js";
import { crud } from "../utils/crud.js";
export const reminders = crud(Reminder, ["name", "time", "days", "active"]);
