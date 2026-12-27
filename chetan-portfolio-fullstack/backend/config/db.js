const mongoose = require("mongoose");
const env = require("./env");
const logger = require("../utils/logger");

const connectDB = async () => {
  mongoose.connection.on("disconnected", () => logger.warn("MongoDB disconnected"));
  mongoose.connection.on("error", (err) => logger.error("MongoDB error:", err.message));

  // Fail within 10s instead of hanging if the cluster is unreachable.
  await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });

  logger.info(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
};

const disconnectDB = async () => {
  await mongoose.connection.close();
  logger.info("MongoDB connection closed.");
};

module.exports = { connectDB, disconnectDB };
