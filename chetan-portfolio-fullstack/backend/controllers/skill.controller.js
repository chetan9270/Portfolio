const Skill = require("../models/Skill");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");

// GET /api/skills?category=Backend
const getSkills = async (req, res) => {
  const filter = {};
  // typeof check: only accept a plain string (never an object) -> prevents NoSQL injection.
  if (typeof req.query.category === "string") filter.category = req.query.category;
  const skills = await Skill.find(filter).sort({ category: 1, name: 1 }).lean();
  new ApiResponse(200, "Skills fetched", skills).send(res);
};

// POST /api/admin/skills
const createSkill = async (req, res) => {
  const skill = await Skill.create(req.body);
  new ApiResponse(201, "Skill created", skill).send(res);
};

// PUT /api/admin/skills/:id
const updateSkill = async (req, res) => {
  const skill = await Skill.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true, runValidators: true });
  if (!skill) throw new ApiError(404, "Skill not found");
  new ApiResponse(200, "Skill updated", skill).send(res);
};

// DELETE /api/admin/skills/:id
const deleteSkill = async (req, res) => {
  const skill = await Skill.findByIdAndDelete(req.params.id);
  if (!skill) throw new ApiError(404, "Skill not found");
  new ApiResponse(200, "Skill deleted", { id: skill._id }).send(res);
};

module.exports = { getSkills, createSkill, updateSkill, deleteSkill };
