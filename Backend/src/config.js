import "dotenv/config";
export const {
  MONGODB_URI,
  JWT_SECRET,
  FRONTEND_URL = "http://localhost:5173",
  NODE_ENV = "development",
  ALLOW_REGISTRATION = "true",
} = process.env;
export const PORT = Number(process.env.PORT || 4000);
if (!MONGODB_URI || !JWT_SECRET || JWT_SECRET.length < 32)
  throw new Error("Configura MONGODB_URI y JWT_SECRET (mínimo 32 caracteres)");
