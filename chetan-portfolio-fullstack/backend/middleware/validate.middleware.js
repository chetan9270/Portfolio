const ApiError = require("../utils/ApiError");

// Factory: validate(schema) returns a middleware that checks req.body against a Zod schema.
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body ?? {});

  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      field: issue.path.join(".") || "body",
      message: issue.message,
    }));
    return next(new ApiError(400, "Validation failed", details));
  }

  // Replace the body with CLEANED data: trimmed, unknown fields stripped.
  req.body = result.data;
  next();
};

// Rejects malformed MongoDB ids (24 hex characters) before touching the database.
const validateObjectId = (paramName = "id") => (req, res, next) => {
  if (!/^[0-9a-fA-F]{24}$/.test(req.params[paramName])) {
    return next(new ApiError(400, `Invalid ${paramName}: ${req.params[paramName]}`));
  }
  next();
};

module.exports = { validate, validateObjectId };
