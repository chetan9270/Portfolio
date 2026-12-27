const { z } = require("zod");
const { text, hasAtLeastOneField, atLeastOneFieldMessage } = require("./common");

// Must match the enums in models/Skill.js
const CATEGORIES = ["Programming", "AI/ML", "Generative AI", "Backend", "Frontend", "Database", "Tools"];
const LEVELS = ["exploring", "learning", "comfortable", "proficient"];

const createSkillSchema = z.object({
  name: text(60),
  category: z.enum(CATEGORIES),
  level: z.enum(LEVELS).optional(),
});

const updateSkillSchema = createSkillSchema.partial().refine(hasAtLeastOneField, atLeastOneFieldMessage);

module.exports = { createSkillSchema, updateSkillSchema };
