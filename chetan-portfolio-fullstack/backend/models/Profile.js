const mongoose = require("mongoose");

const educationSchema = new mongoose.Schema(
  {
    degree: { type: String, required: true, trim: true },
    institution: { type: String, required: true, trim: true },
    startYear: { type: Number },
    expectedGraduationYear: { type: Number },
  },
  { _id: false }
);

const profileSchema = new mongoose.Schema(
  {
    // The portfolio has exactly ONE profile; a unique constant key enforces that.
    singletonKey: { type: String, default: "main", unique: true, immutable: true },
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    headline: { type: String, trim: true, maxlength: 200 },
    bio: { type: String, trim: true, maxlength: 2000 },
    location: { type: String, trim: true },
    publicEmail: { type: String, trim: true, lowercase: true },
    education: [educationSchema],
    interests: [{ type: String, trim: true }],
    socialLinks: {
      github: { type: String, trim: true },
      linkedin: { type: String, trim: true },
      website: { type: String, trim: true },
    },
    resumeUrl: { type: String, trim: true },
    availability: { type: String, trim: true, maxlength: 300 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Profile", profileSchema);
