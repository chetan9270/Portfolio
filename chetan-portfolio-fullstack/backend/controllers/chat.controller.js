const Project = require("../models/Project");
const ApiError = require("../utils/ApiError");
const ragService = require("../services/rag.service");
const { getFullHistory } = require("../services/session.service");

// Controllers stay thin: read the request, call the service, shape the response.
const reply = (res, result) =>
  res.status(200).json({
    success: true,
    answer: result.answer,
    sessionId: result.sessionId,
    sources: result.sources,
  });

// POST /api/chat
const chat = async (req, res) => {
  const { question, sessionId, language } = req.body;
  reply(res, await ragService.answer({ mode: "chat", question, sessionId, language }));
};

// POST /api/chat/resume
const resume = async (req, res) => {
  const { question, sessionId, language } = req.body;
  reply(res, await ragService.answer({ mode: "resume", question, sessionId, language }));
};

// POST /api/chat/recommend
const recommend = async (req, res) => {
  const { interests, sessionId, language } = req.body;
  const question = `I am interested in: ${interests}. Which of the projects should I look at, and why?`;
  reply(res, await ragService.answer({ mode: "recommend", question, sessionId, language }));
};

// POST /api/chat/recruiter
const recruiter = async (req, res) => {
  const { sessionId, language } = req.body;
  const question = "Give me a recruiter-friendly overview of this candidate.";
  reply(res, await ragService.answer({ mode: "recruiter", question, sessionId, language }));
};

// :projectId can be a project slug ("chainsetu") or a MongoDB id.
const resolveSlug = async (projectId) => {
  if (/^[0-9a-fA-F]{24}$/.test(projectId)) {
    const project = await Project.findById(projectId).select("slug").lean();
    if (!project) throw new ApiError(404, "Project not found");
    return project.slug;
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(projectId) || projectId.length > 100) {
    throw new ApiError(400, "Invalid project identifier");
  }
  return projectId;
};

// POST /api/chat/project/:projectId
const explainProject = async (req, res) => {
  const slug = await resolveSlug(req.params.projectId);
  const { question, sessionId, language } = req.body;
  const base = "Explain this project: its problem statement, solution, architecture, technologies, features and challenges.";
  const finalQuestion = question ? `${base} Also address this: ${question}` : base;
  reply(res, await ragService.answer({ mode: "project", question: finalQuestion, sessionId, language, slug }));
};

// GET /api/chat/history/:sessionId
const history = async (req, res) => {
  const messages = await getFullHistory(req.params.sessionId);
  if (!messages) throw new ApiError(404, "Session not found");
  res.status(200).json({ success: true, sessionId: req.params.sessionId, messages });
};

module.exports = { chat, resume, recommend, recruiter, explainProject, history };
