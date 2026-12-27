const { z } = require("zod");
const env = require("../config/env");
const { sanitizeText } = require("../utils/sanitize");

const sessionId = z.uuid().optional();
const language = z.enum(["en", "hi"]).default("en");

// Sanitize first, then enforce length on the CLEAN text.
const cleanText = (min, max) =>
  z
    .string()
    .transform(sanitizeText)
    .pipe(z.string().min(min, "Text is too short").max(max, `Text must be at most ${max} characters`));

const question = cleanText(2, env.CHAT_MAX_QUESTION_LENGTH);

const chatSchema = z.object({ question, sessionId, language });
const resumeSchema = chatSchema;
const recommendSchema = z.object({ interests: cleanText(2, 300), sessionId, language });
const recruiterSchema = z.object({ sessionId, language });
const projectExplainSchema = z.object({ question: question.optional(), sessionId, language });

module.exports = { chatSchema, resumeSchema, recommendSchema, recruiterSchema, projectExplainSchema };
