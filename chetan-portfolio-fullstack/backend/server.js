const env = require("./config/env");
const app = require("./app");
const logger = require("./utils/logger");
const { connectDB, disconnectDB } = require("./config/db");

let server;

const start = async () => {
  await connectDB();
  server = app.listen(env.PORT, () => {
    logger.info(`Server running in ${env.NODE_ENV} mode on port ${env.PORT}`);
    logger.info(`Health check: /api/health`);
  });
};

// Graceful shutdown: stop accepting connections, finish in-flight requests, close the DB.
const shutdown = (signal) => {
  logger.info(`${signal} received. Shutting down gracefully...`);
  setTimeout(() => process.exit(1), 10000).unref();
  if (!server) return process.exit(0);
  server.close(async () => {
    logger.info("HTTP server closed.");
    await disconnectDB();
    process.exit(0);
  });
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("unhandledRejection", (reason) => {
  logger.error("Unhandled Rejection:", reason instanceof Error ? reason.stack : reason);
  shutdown("unhandledRejection");
});

start().catch((err) => {
  logger.error("Failed to start server:", err.message);
  process.exit(1);
});
