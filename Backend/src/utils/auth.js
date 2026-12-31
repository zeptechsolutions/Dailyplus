import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import { JWT_SECRET } from "../config.js";
import { wrap, fail } from "./errors.js";
export const authRequired = wrap(async (req, res, next) => {
  let decoded;
  try {
    decoded = jwt.verify(req.cookies.token, JWT_SECRET, {
      algorithms: ["HS256"],
    });
  } catch {
    fail(401, "Sesión inválida");
  }
  req.user = await User.findById(decoded.id);
  if (!req.user) fail(401, "Usuario no encontrado");
  next();
});
