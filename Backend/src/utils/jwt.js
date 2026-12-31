import jwt from "jsonwebtoken";
import { JWT_SECRET, NODE_ENV } from "../config.js";
export const createToken = (id) =>
  jwt.sign({ id }, JWT_SECRET, { algorithm: "HS256", expiresIn: "7d" });
export const cookieOptions = {
  httpOnly: true,
  secure: NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
};
