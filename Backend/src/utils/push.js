import "../config.js";
import mongoose from "mongoose";
import * as push from "web-push";
import Habit from "../models/habit.model.js";
import Log from "../models/habitLog.model.js";
import Reminder from "../models/reminder.model.js";
import Water from "../models/hydration.model.js";
import Study from "../models/studySession.model.js";
import Goal from "../models/goal.model.js";
import User from "../models/user.model.js";
import { scheduled } from "./dates.js";
const {
  VAPID_PUBLIC_KEY: pub,
  VAPID_PRIVATE_KEY: priv,
  VAPID_SUBJECT: subject,
} = process.env;
export const key = pub && priv && subject ? pub : null;
if (key) push.setVapidDetails(subject, pub, priv);
export const defaults = {
  habits: true,
  reminders: true,
  water: false,
  study: false,
  summary: false,
  goals: false,
  streak: false,
  quiet: true,
};
export const Device = mongoose.model(
  "PushDevice",
  new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    endpoint: { type: String, unique: true, required: true },
    keys: { auth: String, p256dh: String },
    prefs: Object,
    since: Date,
  }),
);
const sentSchema = new mongoose.Schema({
  _id: String,
  created: { type: Date, default: Date.now, expires: 172800 },
});
const Sent = mongoose.model("PushReceipt", sentSchema);
export async function send(d, message) {
  try {
    await push.sendNotification(
      {
        endpoint: d.endpoint,
        keys: { p256dh: d.keys.p256dh, auth: d.keys.auth },
      },
      JSON.stringify(message),
      { TTL: 600, timeout: 12000 },
    );
    return true;
  } catch (e) {
    if ([404, 410].includes(e.statusCode)) {
      await Device.deleteOne({ _id: d._id });
      return false;
    }
    throw e;
  }
}
export function local(now, timeZone) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(now)
      .map((x) => [x.type, x.value]),
  );
  return {
    date: [parts.year, parts.month, parts.day].join("-"),
    time: parts.hour + ":" + parts.minute,
  };
}
export function due(
  p,
  date,
  time,
  habits,
  logs,
  reminders,
  water,
  study,
  settings,
  goals = [],
) {
  const list = [],
    day = new Date(date + "T00:00:00Z").getUTCDay();
  if (p.quiet && (time < "06:00" || time >= "22:00")) return list;
  const pending = habits.filter(
    (h) =>
      scheduled(h, date) &&
      !logs.some((l) => String(l.habit) === String(h._id) && l.completed),
  );
  const add = (id, body, path) =>
    list.push({ title: "Dayli+", body, path, tag: date + "-" + id });
  if (p.habits)
    for (const h of pending)
      if (h.time === time) add(h._id, h.name, "/habitos");
  if (p.reminders)
    for (const r of reminders)
      if (r.active && r.time === time && r.days.includes(day))
        add(r._id, r.name, "/recordatorios");
  if (
    p.water &&
    /^(08|10|12|14|16|18|20):00$/.test(time) &&
    water < settings.waterGoal
  )
    add(
      "water" + time,
      "Agua pendiente · " +
        Number(((settings.waterGoal - water) / 1000).toFixed(3)) +
        " L",
      "/agua",
    );
  if (p.study && time === "18:00" && study < settings.studyGoal)
    add("study", "Aún tienes tiempo de estudio pendiente.", "/estudio");
  if (p.streak && time === "20:00" && pending.length)
    add(
      "streak",
      "Revisa tus hábitos pendientes para cuidar tus rachas.",
      "/habitos",
    );
  if (p.summary && ["07:00", "21:00"].includes(time))
    add(
      "summary" + time,
      "Hábitos pendientes: " +
        pending.length +
        ". Agua: " +
        water / 1000 +
        " L. Estudio: " +
        Math.floor(study / 60) +
        " h " +
        (study % 60) +
        " min.",
      "/",
    );
  if (p.goals && time === "17:00" && goals.length)
    add(
      "goals",
      "Hoy termina el plazo de " +
        goals.length +
        " objetivo(s). Revisa tu avance.",
      "/objetivos",
    );
  return list;
}
async function processDevice(d, now) {
  const u = await User.findById(d.user);
  if (!u) return;
  const zone = u.settings.timezone,
    user = u._id,
    { date } = local(now, zone);
  const filter = { user, date };
  const [habits, logs, reminders, water, study, goals] = await Promise.all([
    Habit.find({ user, active: true }),
    Log.find(filter),
    Reminder.find({ user, active: true }),
    Water.find(filter),
    Study.find(filter),
    Goal.find({ user, endDate: date }),
  ]);
  const p = { ...defaults, ...d.prefs };
  const current = local(now, zone).time;
  if (p.quiet && (current < "06:00" || current >= "22:00")) return;
  const batch = new Map();
  for (let i = 0; i < 5; i++) {
    const instant = new Date(now - i * 60000),
      slot = local(instant, zone);
    if (
      slot.date !== date ||
      Math.floor(+instant / 60000) < Math.floor(+d.since / 60000)
    )
      continue;
    for (const msg of due(
      p,
      date,
      slot.time,
      habits,
      logs,
      reminders,
      water.reduce((a, b) => a + b.amount, 0),
      study.reduce((a, b) => a + b.minutes, 0),
      u.settings,
      goals,
    ))
      batch.set(msg.tag, msg);
  }
  for (const msg of batch.values()) {
    const _id = d.id + "-" + msg.tag;
    const result = await Sent.updateOne(
      { _id },
      { $setOnInsert: { created: new Date() } },
      { upsert: true },
    );
    if (!result.upsertedCount) continue;
    try {
      if (!(await send(d, msg))) break;
    } catch (e) {
      await Sent.deleteOne({ _id });
      console.warn("Push pendiente", e.statusCode || "red");
    }
  }
}
export async function tick() {
  if (!key) throw Error("Configura VAPID");
  for (const d of await Device.find()) await processDevice(d, new Date());
}
export function startPush() {
  if (!key || process.env.PUSH_SCHEDULER === "off") return;
  let busy = false;
  const run = async () => {
    if (busy) return;
    busy = true;
    try {
      await tick();
    } catch {
      console.error("Error al revisar avisos");
    } finally {
      busy = false;
    }
  };
  run();
  setInterval(run, 60000).unref();
}
