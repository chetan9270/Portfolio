const Profile = require("../models/Profile");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const buildUpdate = require("../utils/buildUpdate");

const PROFILE_FILTER = { singletonKey: "main" };

// GET /api/profile
const getProfile = async (req, res) => {
  const profile = await Profile.findOne(PROFILE_FILTER).lean();
  if (!profile) throw new ApiError(404, "Profile not found. Run `npm run seed` first.");
  new ApiResponse(200, "Profile fetched", profile).send(res);
};

// PUT /api/admin/profile
const updateProfile = async (req, res) => {
  const profile = await Profile.findOneAndUpdate(
    PROFILE_FILTER,
    buildUpdate(req.body),
    { new: true, runValidators: true }
  ).lean();
  if (!profile) throw new ApiError(404, "Profile not found. Run `npm run seed` first.");
  new ApiResponse(200, "Profile updated", profile).send(res);
};

module.exports = { getProfile, updateProfile };
