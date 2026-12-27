const Project = require("../models/Project");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const buildUpdate = require("../utils/buildUpdate");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const buildProjectFilter = (query) => {
  const filter = {};
  if (query.featured === "true") filter.featured = true;
  if (typeof query.status === "string") filter.status = query.status;
  if (typeof query.category === "string") filter.category = query.category;
  if (typeof query.technology === "string") {
    // Case-insensitive exact match; user input is escaped so it can't act as a regex.
    filter.technologies = new RegExp(`^${escapeRegex(query.technology)}$`, "i");
  }
  return filter;
};

// GET /api/projects?featured=true&technology=react
const getProjects = async (req, res) => {
  const projects = await Project.find(buildProjectFilter(req.query)).sort({ featured: -1, displayOrder: 1 }).lean();
  new ApiResponse(200, "Projects fetched", projects).send(res);
};

// GET /api/projects/:id
const getProject = async (req, res) => {
  const project = await Project.findById(req.params.id).lean();
  if (!project) throw new ApiError(404, "Project not found");
  new ApiResponse(200, "Project fetched", project).send(res);
};

// POST /api/admin/projects
const createProject = async (req, res) => {
  const project = await Project.create(req.body);
  new ApiResponse(201, "Project created", project).send(res);
};

// PUT /api/admin/projects/:id
const updateProject = async (req, res) => {
  const project = await Project.findByIdAndUpdate(req.params.id, buildUpdate(req.body), { new: true, runValidators: true });
  if (!project) throw new ApiError(404, "Project not found");
  new ApiResponse(200, "Project updated", project).send(res);
};

// DELETE /api/admin/projects/:id
const deleteProject = async (req, res) => {
  const project = await Project.findByIdAndDelete(req.params.id);
  if (!project) throw new ApiError(404, "Project not found");
  new ApiResponse(200, "Project deleted", { id: project._id }).send(res);
};

module.exports = { getProjects, getProject, createProject, updateProject, deleteProject };
