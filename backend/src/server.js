import { app } from "./app.js";
import { pool } from "./config/database.js";
import { env, validateEnvironment } from "./config/env.js";
import { initializeDatabase } from "./config/initialize-database.js";

async function startServer() {
  try {
    validateEnvironment();
    await pool.query("SELECT 1");
    await initializeDatabase();
    app.listen(env.port, () => {
      console.log(`API running at http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error("Could not start the API:", error.message);
    process.exit(1);
  }
}

startServer();

