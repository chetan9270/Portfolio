const { rateLimit } = require("express-rate-limit");

// Builds a limiter that answers with our standard JSON error shape.
const createLimiter = ({ windowMs, limit, message }) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-7", // sends RateLimit-* headers
    legacyHeaders: false,
    handler: (req, res) => {
      res.status(429).json({ success: false, message });
    },
  });

// Applies to every /api request.
const apiLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  message: "Too many requests. Please try again later.",
});

// Chatbot: each call costs money and LLM quota, so it is limited tightly.
const chatMinuteLimiter = createLimiter({
  windowMs: 60 * 1000,
  limit: 10,
  message: "You are sending messages too quickly. Please wait a minute.",
});
const chatHourLimiter = createLimiter({
  windowMs: 60 * 60 * 1000,
  limit: 60,
  message: "Hourly chat limit reached. Please come back later.",
});

// Contact form: anti-spam.
const contactLimiter = createLimiter({
  windowMs: 60 * 60 * 1000,
  limit: 3,
  message: "Too many contact messages from this address. Please try again later.",
});

// Login / register: slows down password guessing.
const authLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: "Too many authentication attempts. Please try again in 15 minutes.",
});

module.exports = { apiLimiter, chatMinuteLimiter, chatHourLimiter, contactLimiter, authLimiter };
