const { z } = require("zod");
const { httpUrl, text, textList, hasAtLeastOneField, atLeastOneFieldMessage, clearable } = require("./common");

const projectFields = z.object({
  title: text(120),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug may contain only lowercase letters, numbers, and hyphens"),
  description: text(3000),
  technologies: textList(30, 60),
  features: textList(30, 200),
  category: textList(10, 60),
  problemStatement: text(2000),
  solution: text(2000),
  architecture: text(3000),
  challenges: textList(20, 500),
  githubUrl: httpUrl,
  liveUrl: httpUrl,
  status: z.enum(["planned", "in-progress", "completed"]),
  featured: z.boolean(),
  displayOrder: z.number().int().min(0).max(1000),
});

const createProjectSchema = projectFields.partial().required({ title: true, description: true });
const CLEARABLE = ["problemStatement", "solution", "architecture", "githubUrl", "liveUrl", "status"];
const updateProjectSchema = projectFields
  .extend(clearable(projectFields.shape, CLEARABLE))
  .partial()
  .refine(hasAtLeastOneField, atLeastOneFieldMessage);

module.exports = { createProjectSchema, updateProjectSchema };
