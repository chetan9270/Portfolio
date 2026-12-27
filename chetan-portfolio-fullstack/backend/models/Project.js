const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true, trim: true, maxlength: 3000 },
    technologies: [{ type: String, trim: true }],
    features: [{ type: String, trim: true }],
    category: [{ type: String, trim: true }],

    // Optional deep-dive fields for the Project Explainer. Leave empty until real details exist.
    problemStatement: { type: String, trim: true },
    solution: { type: String, trim: true },
    architecture: { type: String, trim: true },
    challenges: [{ type: String, trim: true }],

    githubUrl: { type: String, trim: true },
    liveUrl: { type: String, trim: true },
    status: { type: String, enum: ["planned", "in-progress", "completed"] },
    featured: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Auto-generate a URL-friendly slug from the title if none was given.
projectSchema.pre("validate", function () {
  if (!this.slug && this.title) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }
});

projectSchema.index({ featured: -1, displayOrder: 1 });

module.exports = mongoose.model("Project", projectSchema);
