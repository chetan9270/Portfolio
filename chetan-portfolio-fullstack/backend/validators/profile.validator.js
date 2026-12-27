const { z } = require("zod");
const { httpUrl, text, textList, hasAtLeastOneField, atLeastOneFieldMessage, clearable } = require("./common");

const educationSchema = z.object({
  degree: text(200),
  institution: text(200),
  startYear: z.number().int().min(1990).max(2100).optional(),
  expectedGraduationYear: z.number().int().min(1990).max(2100).optional(),
});

const profileFields = z.object({
    fullName: text(100),
    headline: text(200),
    bio: text(2000),
    location: text(100),
    publicEmail: z.email(),
    education: z.array(educationSchema).max(10),
    interests: textList(50, 100),
    socialLinks: z.object({ github: httpUrl, linkedin: httpUrl, website: httpUrl }).partial(),
    resumeUrl: httpUrl,
    availability: text(300),
});

const CLEARABLE = ["headline", "bio", "location", "publicEmail", "resumeUrl", "availability"];
const updateProfileSchema = profileFields
  .extend(clearable(profileFields.shape, CLEARABLE))
  .partial()
  .refine(hasAtLeastOneField, atLeastOneFieldMessage);

module.exports = { updateProfileSchema };
