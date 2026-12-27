const mongoose = require("mongoose");

const certificationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    issuer: { type: String, required: true, trim: true },
    issueDate: { type: Date },
    credentialId: { type: String, trim: true },
    credentialUrl: { type: String, trim: true },
  },
  { timestamps: true }
);

certificationSchema.index({ issueDate: -1 });

module.exports = mongoose.model("Certification", certificationSchema);
