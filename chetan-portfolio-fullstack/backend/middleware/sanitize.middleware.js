const ApiError = require("../utils/ApiError");
const { hasOperatorKeys } = require("../utils/sanitize");

// Rejects bodies containing MongoDB operator-style keys such as {"$ne": ""} or "a.b".
// (Zod already strips unknown fields; this is defense in depth against NoSQL injection.)
const rejectOperatorKeys = (req, res, next) => {
  if (hasOperatorKeys(req.body)) {
    return next(new ApiError(400, "Request contains forbidden characters in field names"));
  }
  next();
};

module.exports = { rejectOperatorKeys };
