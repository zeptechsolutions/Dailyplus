import { fail } from "./errors.js";
export const today = (zone = "America/El_Salvador") =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
export function dateKey(value) {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    Number.isNaN(Date.parse(value)) ||
    new Date(value).toISOString().slice(0, 10) !== value
  )
    fail(400, "Fecha inválida (YYYY-MM-DD)");
  return value;
}
export const day = (req, value) =>
  dateKey(value ?? today(req.user.settings.timezone));
export const shift = (d, n) => {
  const x = new Date(d + "T00:00:00Z");
  x.setUTCDate(x.getUTCDate() + n);
  return x.toISOString().slice(0, 10);
};
export const scheduled = (habit, d) =>
  habit.active &&
  habit.createdDay <= d &&
  habit.days.includes(new Date(d + "T00:00:00Z").getUTCDay());
