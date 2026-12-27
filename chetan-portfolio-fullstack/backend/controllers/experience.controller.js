const Experience = require("../models/Experience");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const buildUpdate = require("../utils/buildUpdate");

// GET /api/experience
const getExperience = async (req, res) => {
  const experience = await Experience.find().sort({ startDate: -1 }).lean();
  new ApiResponse(200, "Experience fetched", experience).send(res);
};

// POST /api/admin/experience
const createExperience = async (req, res) => {
  const item = await Experience.create(req.body);
  new ApiResponse(201, "Experience created", item).send(res);
};

// PUT /api/admin/experience/:id
const updateExperience = async (req, res) => {
  const item = await Experience.findByIdAndUpdate(req.params.id, buildUpdate(req.body), { new: true, runValidators: true });
  if (!item) throw new ApiError(404, "Experience not found");
  new ApiResponse(200, "Experience updated", item).send(res);
};

// DELETE /api/admin/experience/:id
const deleteExperience = async (req, res) => {
  const item = await Experience.findByIdAndDelete(req.params.id);
  if (!item) throw new ApiError(404, "Experience not found");
  new ApiResponse(200, "Experience deleted", { id: item._id }).send(res);
};

module.exports = { getExperience, createExperience, updateExperience, deleteExperience };
