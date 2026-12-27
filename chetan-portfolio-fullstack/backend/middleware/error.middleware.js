const env = require("../config/env");
const ApiError = require("../utils/ApiError");
const logger = require("../utils/logger");

const notFound = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

// Translate known library errors into clean ApiErrors with the right status code.
const normalizeError = (err) => {
  if (err instanceof ApiError) return err;

  if (err.name === "ValidationError" && err.errors) {
    const details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    return new ApiError(400, "Validation failed", details);
  }
  if (err.name === "CastError") {
    return new ApiError(400, `Invalid value for field: ${err.path}`);
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || "field";
    return new ApiError(409, `A record with this ${field} already exists`);
  }
  if (err.type === "entity.too.large") {
    return new ApiError(413, "Request body is too large");
  }
  if (err.type === "entity.parse.failed") {
    return new ApiError(400, "Malformed JSON in request body");
  }
  return err;
};

// Express recognizes an error handler by its FOUR parameters. Do not remove `next`.
const errorHandler = (rawError, req, res, next) => {
  const err = normalizeError(rawError);
  const statusCode = err.statusCode || err.status || 500;
  const isServerError = statusCode >= 500;

  if (isServerError) {
    logger.error(`[${req.method}] ${req.originalUrl} ->`, err.stack || err.message);
  } else {
    logger.warn(`[${req.method}] ${req.originalUrl} -> ${statusCode} ${err.message}`);
  }

  res.status(statusCode).json({
    success: false,
    message: isServerError && env.isProduction ? "Internal server error" : err.message,
    ...(err.details && { errors: err.details }),
    ...(!env.isProduction && isServerError && { stack: err.stack }),
  });
};

module.exports = { notFound, errorHandler };
