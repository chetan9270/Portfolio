const { z } = require("zod");
const { text } = require("./common");

// bcrypt only uses the first 72 bytes, so we cap the length.
const password = z
  .string()
  .min(10, "Password must be at least 10 characters")
  .max(72, "Password must be at most 72 characters")
  .regex(/[A-Za-z]/, "Password must contain a letter")
  .regex(/[0-9]/, "Password must contain a number");

const registerAdminSchema = z.object({
  name: text(100),
  email: z.email(),
  password,
  role: z.enum(["admin", "superadmin"]).optional(),
});

const loginAdminSchema = z.object({
  email: z.email(),
  password: z.string().min(1).max(72),
});

module.exports = { registerAdminSchema, loginAdminSchema };
