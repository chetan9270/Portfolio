const dotenv = require("dotenv");

// Loads .env into process.env (quiet: no startup banner).
dotenv.config({ quiet: true });

// Variables the app cannot run without. Fail fast at boot, not mid-request.
const requiredVars = ["MONGODB_URI", "GEMINI_API_KEY", "JWT_SECRET"];

const missing = requiredVars.filter((name) => !process.env[name]);
if (missing.length > 0) {
  throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
}
if (process.env.JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET must be at least 32 characters long");
}

const toInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) ? fallback : parsed;
};

const toList = (value) =>
  (value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

const env = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: toInt(process.env.PORT, 5000),
  // Number of reverse proxies in front of the app (Render = 1). Needed for correct client IPs.
  TRUST_PROXY: toInt(process.env.TRUST_PROXY, process.env.NODE_ENV === "production" ? 1 : 0),
  CLIENT_URLS: toList(process.env.CLIENT_URLS),

  MONGODB_URI: process.env.MONGODB_URI,

  PORTFOLIO_OWNER_NAME: process.env.PORTFOLIO_OWNER_NAME || "the portfolio owner",

  // AI
  GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  GEMINI_CHAT_MODEL: process.env.GEMINI_CHAT_MODEL || "gemini-2.5-flash",
  GEMINI_EMBEDDING_MODEL: process.env.GEMINI_EMBEDDING_MODEL || "gemini-embedding-001",
  EMBEDDING_DIMENSIONS: toInt(process.env.EMBEDDING_DIMENSIONS, 768),
  LLM_TIMEOUT_MS: toInt(process.env.LLM_TIMEOUT_MS, 25000),
  LLM_MAX_OUTPUT_TOKENS: toInt(process.env.LLM_MAX_OUTPUT_TOKENS, 2048),

  // RAG
  VECTOR_COLLECTION: process.env.VECTOR_COLLECTION || "knowledge_vectors",
  VECTOR_INDEX_NAME: process.env.VECTOR_INDEX_NAME || "portfolio_vector_index",
  RAG_TOP_K: toInt(process.env.RAG_TOP_K, 5),
  CHAT_HISTORY_LIMIT: toInt(process.env.CHAT_HISTORY_LIMIT, 10),
  CHAT_MAX_QUESTION_LENGTH: toInt(process.env.CHAT_MAX_QUESTION_LENGTH, 500),

  // Auth
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "1d",

  // Email (optional: contact messages are saved even if SMTP is not configured)
  SMTP_HOST: process.env.SMTP_HOST,
  SMTP_PORT: toInt(process.env.SMTP_PORT, 587),
  SMTP_SECURE: process.env.SMTP_SECURE === "true",
  SMTP_USER: process.env.SMTP_USER,
  SMTP_PASS: process.env.SMTP_PASS,
  EMAIL_FROM: process.env.EMAIL_FROM,
  CONTACT_RECEIVER_EMAIL: process.env.CONTACT_RECEIVER_EMAIL,
};

env.isProduction = env.NODE_ENV === "production";
env.emailConfigured = Boolean(
  env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS && env.CONTACT_RECEIVER_EMAIL
);

module.exports = env;
