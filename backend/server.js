require("dotenv").config();

const env = require("./config/env");
const connectDB = require("./config/db");
const app = require("./app");
const { startEmailScheduler } = require("./services/emailScheduler");

async function startServer() {
  try {
    await connectDB();
    startEmailScheduler();

    app.listen(env.PORT, () => {
      console.log(`Server running at http://localhost:${env.PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
}

startServer();
