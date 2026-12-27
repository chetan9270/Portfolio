const mongoose = require("mongoose");

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true, maxlength: 60 },
    category: {
      type: String,
      required: true,
      enum: ["Programming", "AI/ML", "Generative AI", "Backend", "Frontend", "Database", "Tools"],
    },
    // Honest by design: defaults to "exploring" so nothing is overstated.
    level: {
      type: String,
      enum: ["exploring", "learning", "comfortable", "proficient"],
      default: "exploring",
    },
  },
  { timestamps: true }
);

skillSchema.index({ category: 1 });

module.exports = mongoose.model("Skill", skillSchema);
