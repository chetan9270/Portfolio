const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const env = require("../config/env");
const Admin = require("../models/Admin");
const Contact = require("../models/Contact");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const { ingestKnowledgeBase } = require("../services/ingestion.service");

const signToken = (admin) =>
  jwt.sign({ sub: String(admin._id), role: admin.role }, env.JWT_SECRET, {
    algorithm: "HS256",
    expiresIn: env.JWT_EXPIRES_IN,
  });

const publicAdmin = (admin) => ({ id: admin._id, name: admin.name, email: admin.email, role: admin.role });

// POST /api/admin/register
// The route guard allows this only for (a) the very first admin, or (b) a logged-in superadmin.
const register = async (req, res) => {
  const { name, email, password, role } = req.body;
  const isFirstAdmin = req.bootstrap === true;

  const admin = await Admin.create({
    name,
    email,
    password, // hashed by the model's pre-save hook
    role: isFirstAdmin ? "superadmin" : role || "admin",
  });
  new ApiResponse(201, "Admin registered", publicAdmin(admin)).send(res);
};

// A hash to compare against when the email doesn't exist, so response time doesn't reveal
// whether an account exists. Computed once, lazily.
let dummyHash;
const getDummyHash = () => (dummyHash ??= bcrypt.hashSync("not-a-real-password", 12));

// POST /api/admin/login
const login = async (req, res) => {
  const { email, password } = req.body;
  const admin = await Admin.findOne({ email }).select("+password");

  const passwordOk = admin
    ? await admin.comparePassword(password)
    : (await bcrypt.compare(password, getDummyHash()), false);

  // Same message for "no such user" and "wrong password": don't help attackers enumerate accounts.
  if (!admin || !passwordOk) throw new ApiError(401, "Invalid email or password");

  new ApiResponse(200, "Login successful", {
    token: signToken(admin),
    tokenType: "Bearer",
    expiresIn: env.JWT_EXPIRES_IN,
    admin: publicAdmin(admin),
  }).send(res);
};

// GET /api/admin/me
const me = async (req, res) => {
  const admin = await Admin.findById(req.admin.id);
  if (!admin) throw new ApiError(404, "Admin not found");
  new ApiResponse(200, "Admin profile", publicAdmin(admin)).send(res);
};

// GET /api/admin/contacts?page=1
const listContacts = async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = 25;
  const [items, total] = await Promise.all([
    Contact.find().sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Contact.estimatedDocumentCount(),
  ]);
  new ApiResponse(200, "Contacts fetched", { page, limit, total, items }).send(res);
};

// POST /api/admin/knowledge/reindex   body: { "source": "db" | "json" }
const reindexKnowledge = async (req, res) => {
  const source = req.body?.source === "json" ? "json" : "db";
  const result = await ingestKnowledgeBase({ source });
  new ApiResponse(200, "Knowledge base re-indexed", result).send(res);
};

module.exports = { register, login, me, listContacts, reindexKnowledge };
