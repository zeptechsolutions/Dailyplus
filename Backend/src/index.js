import app from "./App.js";
import { connectDB } from "./database.js";
import { PORT } from "./config.js";
import { startPush } from "./utils/push.js";

try {
    await connectDB();

    startPush();

    app.listen(PORT, () => {
        console.log(`🚀 Dayli+ API: puerto ${PORT}`);
        console.log(`🌐 http://localhost:${PORT}`);
    });

} catch (error) {
    console.error("❌ Error al iniciar Dayli+:", error.message);
    process.exit(1);
}