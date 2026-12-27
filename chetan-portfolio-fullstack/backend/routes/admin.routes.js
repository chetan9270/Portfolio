const express = require("express");
const admin = require("../controllers/admin.controller");
const profile = require("../controllers/profile.controller");
const skills = require("../controllers/skill.controller");
const projects = require("../controllers/project.controller");
const experience = require("../controllers/experience.controller");
const certifications = require("../controllers/certification.controller");

const Admin = require("../models/Admin");
const { authenticate, authorize } = require("../middleware/auth.middleware");
const { validate, validateObjectId } = require("../middleware/validate.middleware");
const { authLimiter } = require("../middleware/rateLimit.middleware");

const { registerAdminSchema, loginAdminSchema } = require("../validators/admin.validator");
const { updateProfileSchema } = require("../validators/profile.validator");
const { createSkillSchema, updateSkillSchema } = require("../validators/skill.validator");
const { createProjectSchema, updateProjectSchema } = require("../validators/project.validator");
const { createExperienceSchema, updateExperienceSchema } = require("../validators/experience.validator");
const { createCertificationSchema, updateCertificationSchema } = require("../validators/certification.validator");

const router = express.Router();

// Registration is open ONLY while no admin exists (first-run bootstrap).
// After that, only a logged-in superadmin may create more admins.
const registerGuard = async (req, res, next) => {
  if ((await Admin.countDocuments()) === 0) {
    req.bootstrap = true;
    return next();
  }
  await authenticate(req, res, () => {});
  return authorize("superadmin")(req, res, next);
};

router.post("/register", authLimiter, validate(registerAdminSchema), registerGuard, admin.register);
router.post("/login", authLimiter, validate(loginAdminSchema), admin.login);

// ---- Everything below requires a valid JWT and an admin role ----
router.use(authenticate, authorize("admin", "superadmin"));

router.get("/me", admin.me);
router.get("/contacts", admin.listContacts);
router.post("/knowledge/reindex", admin.reindexKnowledge);

router.put("/profile", validate(updateProfileSchema), profile.updateProfile);

router.post("/skills", validate(createSkillSchema), skills.createSkill);
router.put("/skills/:id", validateObjectId(), validate(updateSkillSchema), skills.updateSkill);
router.delete("/skills/:id", validateObjectId(), skills.deleteSkill);

router.post("/projects", validate(createProjectSchema), projects.createProject);
router.put("/projects/:id", validateObjectId(), validate(updateProjectSchema), projects.updateProject);
router.delete("/projects/:id", validateObjectId(), projects.deleteProject);

router.post("/experience", validate(createExperienceSchema), experience.createExperience);
router.put("/experience/:id", validateObjectId(), validate(updateExperienceSchema), experience.updateExperience);
router.delete("/experience/:id", validateObjectId(), experience.deleteExperience);

router.post("/certifications", validate(createCertificationSchema), certifications.createCertification);
router.put("/certifications/:id", validateObjectId(), validate(updateCertificationSchema), certifications.updateCertification);
router.delete("/certifications/:id", validateObjectId(), certifications.deleteCertification);

module.exports = router;
