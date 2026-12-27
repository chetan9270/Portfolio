const { z } = require("zod");
const { text, textList, hasAtLeastOneField, atLeastOneFieldMessage, clearable } = require("./common");

const experienceFields = z.object({
  title: text(150),
  organization: text(150),
  type: z.enum(["internship", "full-time", "part-time", "freelance", "open-source", "hackathon", "other"]),
  location: text(100),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  current: z.boolean(),
  description: text(2000),
  highlights: textList(20, 300),
  technologies: textList(30, 60),
});

const createExperienceSchema = experienceFields
  .partial()
  .required({ title: true, organization: true, startDate: true })
  .refine((d) => !d.endDate || d.endDate >= d.startDate, {
    message: "endDate cannot be before startDate",
    path: ["endDate"],
  });

const updateExperienceSchema = experienceFields
  .extend(clearable(experienceFields.shape, ["location", "endDate", "description"]))
  .partial()
  .refine(hasAtLeastOneField, atLeastOneFieldMessage);

module.exports = { createExperienceSchema, updateExperienceSchema };
