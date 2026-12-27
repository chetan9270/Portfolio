const mongoose = require("mongoose");

const experienceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    organization: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ["internship", "full-time", "part-time", "freelance", "open-source", "hackathon", "other"],
      default: "other",
    },
    location: { type: String, trim: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date },
    current: { type: Boolean, default: false },
    description: { type: String, trim: true, maxlength: 2000 },
    highlights: [{ type: String, trim: true }],
    technologies: [{ type: String, trim: true }],
  },
  { timestamps: true }
);

experienceSchema.index({ startDate: -1 });

module.exports = mongoose.model("Experience", experienceSchema);
