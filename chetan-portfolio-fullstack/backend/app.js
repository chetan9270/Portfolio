const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const mongoose = require("mongoose");

const env = require("./config/env");
const { notFound, errorHandler } = require("./middleware/error.middleware");
const { apiLimiter } = require("./middleware/rateLimit.middleware");
const { rejectOperatorKeys } = require("./middleware/sanitize.middleware");

const profileRoutes = require("./routes/profile.routes");
const skillRoutes = require("./routes/skill.routes");
const projectRoutes = require("./routes/project.routes");
const experienceRoutes = require("./routes/experience.routes");
const certificationRoutes = require("./routes/certification.routes");
const contactRoutes = require("./routes/contact.routes");
const chatRoutes = require("./routes/chat.routes");
const adminRoutes = require("./routes/admin.routes");

const app = express();

// Behind Render's proxy, req.ip would be the proxy's IP (breaking rate limits) without this.
app.set("trust proxy", env.TRUST_PROXY);

app.use(helmet());

app.use(
  cors({
    origin(origin, callback) {
      // No Origin header = Postman/curl/server-to-server: allowed (CORS is a browser rule).
      if (!origin || env.CLIENT_URLS.includes(origin)) return callback(null, true);
      const error = new Error(`Origin ${origin} is not allowed by CORS`);
      error.statusCode = 403;
      return callback(error);
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

app.use(morgan(env.isProduction ? "combined" : "dev"));

app.use(express.json({ limit: "10kb" })); // request size limit
app.use(rejectOperatorKeys); // NoSQL-injection style keys ($ne, a.b) are refused

const DB_STATES = { 0: "disconnected", 1: "connected", 2: "connecting", 3: "disconnecting" };
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "AI Portfolio API is running",
    data: {
      environment: env.NODE_ENV,
      database: DB_STATES[mongoose.connection.readyState] || "unknown",
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
});

app.use("/api", apiLimiter);

// Public, read-only portfolio APIs
app.use("/api/profile", profileRoutes);
app.use("/api/skills", skillRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/experience", experienceRoutes);
app.use("/api/certifications", certificationRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/chat", chatRoutes);

// Protected admin APIs (all writes live here)
app.use("/api/admin", adminRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
