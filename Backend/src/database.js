import mongoose from "mongoose";
import { MONGODB_URI } from "./config.js";

export const connectDB = async () => {
    const connection = await mongoose.connect(MONGODB_URI);

    console.log("✅ MongoDB Atlas conectado correctamente");
    console.log(`📦 Base de datos: ${connection.connection.name}`);

    return connection;
};