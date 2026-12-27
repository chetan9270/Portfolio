const mongoose = require("mongoose");

const contactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"],
    },
    subject: { type: String, trim: true, maxlength: 150 },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    status: { type: String, enum: ["new", "read", "replied", "spam"], default: "new" },
    emailNotificationSent: { type: Boolean, default: false },
    ipAddress: { type: String },
  },
  { timestamps: true }
);

contactSchema.index({ createdAt: -1 });
// Supports the duplicate-submission check (same email recently).
contactSchema.index({ email: 1, createdAt: -1 });

module.exports = mongoose.model("Contact", contactSchema);
