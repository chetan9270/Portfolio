const express = require("express");
const chat = require("../controllers/chat.controller");
const { validate } = require("../middleware/validate.middleware");
const { chatMinuteLimiter, chatHourLimiter } = require("../middleware/rateLimit.middleware");
const {
  chatSchema, resumeSchema, recommendSchema, recruiterSchema, projectExplainSchema,
} = require("../validators/chat.validator");
const ApiError = require("../utils/ApiError");

const router = express.Router();

// Every chat route costs LLM quota, so every route is rate limited.
router.use(chatMinuteLimiter, chatHourLimiter);

router.post("/", validate(chatSchema), chat.chat);
router.post("/resume", validate(resumeSchema), chat.resume);
router.post("/recommend", validate(recommendSchema), chat.recommend);
router.post("/recruiter", validate(recruiterSchema), chat.recruiter);
router.post("/project/:projectId", validate(projectExplainSchema), chat.explainProject);

router.get(
  "/history/:sessionId",
  (req, res, next) =>
    /^[0-9a-f-]{36}$/i.test(req.params.sessionId) ? next() : next(new ApiError(400, "Invalid session id")),
  chat.history
);

module.exports = router;
