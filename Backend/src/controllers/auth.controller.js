import bcrypt from "bcryptjs";
import User from "../models/user.model.js";
import { ALLOW_REGISTRATION } from "../config.js";
import { createToken, cookieOptions } from "../utils/jwt.js";
import { fail } from "../utils/errors.js";
const safe = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  settings: u.settings,
});
const session = (res, u, status = 200) =>
  res
    .cookie("token", createToken(u.id), {
      ...cookieOptions,
      maxAge: 7 * 86400000,
    })
    .status(status)
    .json(safe(u));
export async function register(req, res) {
  if (ALLOW_REGISTRATION !== "true") fail(403, "Registro cerrado");
  const { name, email, password } = req.body;
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string" ||
    password.length !== 8 ||
    Buffer.byteLength(password) > 72
  )
    fail(400, "Datos inválidos; contraseña de 8 caracteres exactos");
  const u = await User.create({
    name,
    email,
    password: await bcrypt.hash(password, 12),
  });
  session(res, u, 201);
}
export async function login(req, res) {
  const { email, password } = req.body;
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    Buffer.byteLength(password) > 72
  )
    fail(400, "Datos inválidos");
  const u = await User.findOne({ email: email.trim().toLowerCase() }).select(
    "+password",
  );
  if (!u || !(await bcrypt.compare(password, u.password)))
    fail(401, "Credenciales inválidas");
  session(res, u);
}
export function logout(req, res) {
  res.clearCookie("token", cookieOptions).json({ message: "Sesión cerrada" });
}
export function profile(req, res) {
  res.json(safe(req.user));
}
export async function settings(req, res) {
  for (const k of ["waterGoal", "studyGoal", "timezone", "theme"])
    if (req.body[k] !== undefined) req.user.settings[k] = req.body[k];
  await req.user.save();
  res.json(safe(req.user));
}
export async function changePassword(req, res) {
  const { current, password } = req.body;
  if (
    typeof password !== "string" ||
    password.length !== 8 ||
    typeof current !== "string" ||
    Buffer.byteLength(current) > 72
  )
    fail(400, "Revisa las contraseñas");
  const user = await User.findById(req.user.id).select("+password");
  if (!user || !(await bcrypt.compare(current, user.password)))
    fail(401, "Contraseña actual incorrecta");
  user.password = await bcrypt.hash(password, 12);
  await user.save();
  session(res, user);
}
