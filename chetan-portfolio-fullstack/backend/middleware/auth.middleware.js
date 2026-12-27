const jwt = require("jsonwebtoken");
const env = require("../config/env");
const Admin = require("../models/Admin");
const ApiError = require("../utils/ApiError");

// Verifies the "Authorization: Bearer <token>" header and attaches req.admin.
const authenticate = async (req, res, next) => {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) {
    throw new ApiError(401, "Authentication required");
  }

  let payload;
  try {
    // Pin the algorithm so a forged token can't switch to "none".
    payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ["HS256"] });
  } catch (err) {
    throw new ApiError(401, err.name === "TokenExpiredError" ? "Token expired" : "Invalid token");
  }

  // Re-check the database so deleted admins lose access immediately.
  const admin = await Admin.findById(payload.sub).lean();
  if (!admin) throw new ApiError(401, "Account no longer exists");

  req.admin = { id: String(admin._id), email: admin.email, role: admin.role };
  next();
};

// Role-based access control: authorize("superadmin"), authorize("admin", "superadmin")
const authorize = (...roles) => (req, res, next) => {
  if (!req.admin) throw new ApiError(401, "Authentication required");
  if (!roles.includes(req.admin.role)) {
    throw new ApiError(403, "You do not have permission to perform this action");
  }
  next();
};

module.exports = { authenticate, authorize };
