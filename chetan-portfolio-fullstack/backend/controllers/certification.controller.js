const Certification = require("../models/Certification");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const buildUpdate = require("../utils/buildUpdate");

// GET /api/certifications
const getCertifications = async (req, res) => {
  const certifications = await Certification.find().sort({ issueDate: -1 }).lean();
  new ApiResponse(200, "Certifications fetched", certifications).send(res);
};

// POST /api/admin/certifications
const createCertification = async (req, res) => {
  const item = await Certification.create(req.body);
  new ApiResponse(201, "Certification created", item).send(res);
};

// PUT /api/admin/certifications/:id
const updateCertification = async (req, res) => {
  const item = await Certification.findByIdAndUpdate(req.params.id, buildUpdate(req.body), { new: true, runValidators: true });
  if (!item) throw new ApiError(404, "Certification not found");
  new ApiResponse(200, "Certification updated", item).send(res);
};

// DELETE /api/admin/certifications/:id
const deleteCertification = async (req, res) => {
  const item = await Certification.findByIdAndDelete(req.params.id);
  if (!item) throw new ApiError(404, "Certification not found");
  new ApiResponse(200, "Certification deleted", { id: item._id }).send(res);
};

module.exports = { getCertifications, createCertification, updateCertification, deleteCertification };
